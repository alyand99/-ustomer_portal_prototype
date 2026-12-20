"""Forced SSH command for the static portal."""
import fcntl
import io
import os
from pathlib import Path
import re
import shutil
import signal
import sys
import tempfile
import urllib.request
import zipfile

ROOT = Path('/var/www/alyand99prototypes.ru')
LIMIT = 8 * 1024 * 1024
ALLOWED = re.compile(r'index\.html|invoice-demo\.pdf|assets/[a-zA-Z0-9_-]+\.(?:js|css|woff2)')


def unpack(data, folder):
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        files = archive.infolist()
        names = {item.filename for item in files}
        if len(files) > 100 or len(files) != len(names) or sum(i.file_size for i in files) > LIMIT:
            raise ValueError('Invalid archive size')
        if not {'index.html', 'invoice-demo.pdf'} <= names or not all(map(ALLOWED.fullmatch, names)):
            raise ValueError('Unexpected files')
        (folder / 'assets').mkdir()
        for item in files:
            (folder / item.filename).write_bytes(archive.read(item))
    html = (folder / 'index.html').read_text()
    refs = set(re.findall(r'(?:src|href)="\./(assets/[^"]+)"', html))
    if not refs <= names or not all(any(r.endswith(ext) for r in refs) for ext in ('.js', '.css')):
        raise ValueError('Missing assets')
    if not (folder / 'invoice-demo.pdf').read_bytes().startswith(b'%PDF-'):
        raise ValueError('Invalid invoice')


def activate(target):
    link = ROOT / '.next'
    link.unlink(missing_ok=True)
    link.symlink_to(target)
    link.replace(ROOT / 'current')


def main():
    signal.alarm(90)
    command = os.environ.get('SSH_ORIGINAL_COMMAND', '')
    if not re.fullmatch('publish [a-f0-9]{40}', command):
        sys.exit('Expected publish and commit SHA')
    os.umask(0o022)
    lock = (ROOT / '.publish.lock').open('a')
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    data = sys.stdin.buffer.read(LIMIT + 1)
    if len(data) > LIMIT:
        sys.exit('Archive too large')
    previous = (ROOT / 'current').readlink()
    releases = ROOT / 'releases'
    folder = Path(tempfile.mkdtemp(prefix='ci-' + command[8:20] + '-', dir=releases))
    try:
        unpack(data, folder)
        folder.chmod(0o755)
        activate(folder.relative_to(ROOT))
        try:
            for path in folder.rglob('*'):
                if path.is_file():
                    url = 'http://127.0.0.1/' + path.relative_to(folder).as_posix()
                    req = urllib.request.Request(url, headers={'Host': 'alyand99prototypes.ru'})
                    with urllib.request.urlopen(req, timeout=3) as response:
                        if response.read(LIMIT + 1) != path.read_bytes():
                            raise ValueError('HTTP verification failed')
        except BaseException:
            activate(previous)
            raise
    except BaseException:
        if (ROOT / 'current').resolve() != folder:
            shutil.rmtree(folder)
        raise
    print('Verified', folder.name, 'previous', previous)
    history = sorted(releases.glob('ci-*'), key=lambda p: p.stat().st_mtime, reverse=True)
    for old in history[5:]:
        if old != folder and old != (ROOT / previous).resolve() and old.is_dir() and not old.is_symlink():
            shutil.rmtree(old)


if __name__ == '__main__':
    main()
