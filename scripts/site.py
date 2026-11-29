#!/usr/bin/env python3
"""Build the currently linked static website, without local drafts or backups."""
import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
EXCLUDED = {'.oil-ui', '.git', 'design-preview', 'dist', 'scripts'}


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.references = []
        self.ids = set()
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        for key in ('src', 'href', 'poster'):
            if attrs.get(key):
                self.references.append(attrs[key])


def local_reference(value, source):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path:
        return None
    if url.path.startswith('/'):
        raise ValueError(f'{source}: use relative paths for GitHub project Pages: {url.path}')
    target = (ROOT / source).parent / unquote(url.path)
    relative = target.resolve().relative_to(ROOT)
    if EXCLUDED.intersection(relative.parts) or 'research' in relative.parts:
        raise ValueError(f'{source}: references a local-only file: {relative}')
    if not target.is_file():
        raise ValueError(f'{source}: missing file: {relative}')
    return relative.as_posix()


def collect(config):
    pending = list(config['entrypoints'] + config['runtime_assets'] + config['license_files'])
    files, links = set(), []
    while pending:
        source = pending.pop()
        if source in files:
            continue
        path = ROOT / source
        if not path.is_file():
            raise ValueError(f'Missing file: {source}')
        files.add(source)
        if path.suffix not in {'.html', '.css', '.js', '.svg'}:
            continue
        text = path.read_text()
        if 'file:///Users/' in text:
            raise ValueError(f'{source}: contains a computer-specific file URL')
        refs = Page(text).references if path.suffix in {'.html', '.svg'} else []
        # CSS background URLs, including styles embedded in HTML.
        if path.suffix != '.js':
            refs += [m.group(2) for m in re.finditer(r'url\(\s*([\"\']?)(.*?)\1\s*\)', text)]
        for ref in refs:
            target = local_reference(ref, source)
            if target:
                pending.append(target)
            if path.suffix == '.html' and urlsplit(ref).fragment and not urlsplit(ref).scheme:
                links.append((source, target or source, unquote(urlsplit(ref).fragment)))
    ids = {f: Page((ROOT / f).read_text()).ids for f in files if f.endswith('.html')}
    for source, target, fragment in links:
        if target in ids and fragment not in ids[target]:
            raise ValueError(f'{source}: missing anchor {target}#{fragment}')
    return sorted(files)


def build(files, config):
    output = ROOT / 'dist'
    if output.exists():
        shutil.rmtree(output)
    output.mkdir()
    for source in files:
        target = output / source
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.endswith('.html') and not config.get('search_indexing', False):
            text = (ROOT / source).read_text()
            text = re.sub(r'<head>', '<head><meta name="robots" content="noindex, nofollow">', text, count=1)
            target.write_text(text)
        else:
            shutil.copy2(ROOT / source, target)
    (output / '.nojekyll').touch()
    (output / 'robots.txt').write_text('User-agent: *\nDisallow: /\n' if not config.get('search_indexing', False) else 'User-agent: *\nAllow: /\n')
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['check', 'build'])
    args = parser.parse_args()
    config = json.loads((ROOT / 'site.json').read_text())
    try:
        files = collect(config)
        if args.command == 'build':
            output = build(files, config)
            print(f'Built {len(files)} linked files into {output}')
        else:
            print(f'Checked {len(files)} files: local links, assets and anchors are valid')
    except (ValueError, OSError) as error:
        print(error, file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
