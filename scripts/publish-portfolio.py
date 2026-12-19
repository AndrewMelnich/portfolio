#!/usr/bin/python3 -I
"""Forced SSH command for the unprivileged portfolio-deploy user on FirstVDS."""
import fcntl
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

ROOT = Path('/data/portfolio/site/releases')
HOST = 'andrewmelnichenko.com'


def switch(target):
    link = ROOT / '.next'
    link.unlink(missing_ok=True)
    link.symlink_to(target)
    link.replace(ROOT / 'current')


def unpack(folder):
    remaining = 200 * 1024 * 1024
    with tarfile.open(fileobj=sys.stdin.buffer, mode='r|gz') as archive:
        for i, entry in enumerate(archive):
            remaining -= entry.size
            if remaining < 0 or i > 10000 or not (entry.isfile() or entry.isdir()):
                raise ValueError('Unexpected archive contents')
            archive.extract(entry, folder, filter='data')
    for name in ['index.html', 'en/index.html', 'cases/index.html', 'sitemap.xml']:
        if not (folder / name).stat().st_size:
            raise ValueError(f'Empty {name}')
    folder.chmod(0o755)


def verify(folder):
    for route, file in [('/', 'index.html'), ('/en/', 'en/index.html'),
                        ('/cases/', 'cases/index.html'), ('/sitemap.xml', 'sitemap.xml')]:
        body = subprocess.check_output([
            'curl', '-fsS', '--max-time', '10', '--resolve', f'{HOST}:443:127.0.0.1',
            f'https://{HOST}{route}',
        ])
        if body != (folder / file).read_bytes():
            raise RuntimeError(f'Unexpected response at {route}')


def publish():
    sha = os.environ.get('SSH_ORIGINAL_COMMAND', '')
    if not re.fullmatch('[0-9a-f]{40}', sha):
        sys.exit('Expected a commit SHA')
    previous = os.readlink(ROOT / 'current')
    folder = Path(tempfile.mkdtemp(prefix=sha + '-', dir=ROOT))
    try:
        unpack(folder)
        switch(folder.name)
        verify(folder)
    except BaseException:
        switch(previous)
        shutil.rmtree(folder)
        raise
    for old in ROOT.glob('????????????????????????????????????????-*'):
        if old.name not in (previous, folder.name):
            shutil.rmtree(old)
    print(f'Published {sha}, previous release: {previous}')


with (ROOT / '.lock').open('a') as lock:
    fcntl.flock(lock, fcntl.LOCK_EX)
    publish()
