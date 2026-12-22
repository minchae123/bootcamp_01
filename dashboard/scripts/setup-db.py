"""Local-only Supabase setup. No database password is echoed."""
from argparse import ArgumentParser
from getpass import getpass
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
import subprocess

parser = ArgumentParser()
parser.add_argument("--reset-password", action="store_true", help="Re-enter the database password.")
parser.add_argument("--copy-url", action="store_true", help="Copy DATABASE_URL to the Mac clipboard, without displaying it.")
args = parser.parse_args()

root = Path(__file__).resolve().parents[1]
env = root / ".env"
if not env.exists():
    raise SystemExit(".env 파일을 먼저 생성하세요.")
template = env.read_text()

def read_url(text, key):
    for line in text.splitlines():
        if line.startswith(key + "="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""

def replace_password(url, password):
    parts = urlsplit(url)
    if not parts.username or not parts.hostname:
        raise SystemExit(".env의 연결 문자열 형식을 확인하세요.")
    host = parts.netloc.rsplit("@", 1)[-1]
    return urlunsplit(parts._replace(netloc=f"{parts.username}:{quote(password, safe='')}@{host}"))

if args.copy_url:
    url = read_url(template, "DATABASE_URL")
    if not url or "YOUR-DATABASE-PASSWORD" in url:
        raise SystemExit("먼저 DB 연결을 설정하세요.")
    subprocess.run(["pbcopy"], input=url, text=True, check=True)
    print("DATABASE_URL을 클립보드에 복사했습니다. Vercel의 Secret Value에 붙여넣으세요.")
    raise SystemExit(0)

if args.reset_password or "YOUR-DATABASE-PASSWORD" in template:
    password = getpass("Supabase DATABASE password (입력 내용은 표시되지 않음): ")
    if not password:
        raise SystemExit("비밀번호를 입력하세요.")
    for key in ("DATABASE_URL", "DIRECT_URL"):
        old = read_url(template, key)
        new = replace_password(old, password)
        template = "\n".join(f'{key}="{new}"' if l.startswith(key+"=") else l for l in template.splitlines()) + "\n"
    env.write_text(template)
    env.chmod(0o600)
    del password
else:
    if not read_url(template, "DATABASE_URL") or not read_url(template, "DIRECT_URL"):
        raise SystemExit("먼저 .env에 Supabase 연결 문자열을 입력하세요.")
    print("기존 .env 설정을 사용합니다.")

for command in [
    ["npx", "--no-install", "prisma", "migrate", "deploy"],
    ["npx", "--no-install", "prisma", "db", "seed"],
    ["npm", "run", "build"],
]:
    result = subprocess.run(command, cwd=root)
    if result.returncode:
        if command[2:4] == ["prisma", "migrate"]:
            print("DB 연결/마이그레이션 실패. P1000(인증 오류)이면 Supabase DB 비밀번호를 확인한 뒤 --reset-password로 다시 실행하세요.")
        raise SystemExit(result.returncode)
print("DB 및 빌드 준비 완료.")
