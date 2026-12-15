#!/bin/sh
# Tests scripts/check-ci-downloads.sh: sh tests/ci-downloads-test.sh
# Fixtures: tests/fixtures/ci-downloads/bad.yml is the ci.yml of pyck-ai/opencode
# before it stopped downloading shellcheck (the download is on line 75);
# good.yml is the same workflow after the fix. Added-lines mode runs in a
# throwaway git repository under a mktemp -d directory.
# Prints PASS or FAIL per check and exits 1 if any check failed.
set -u

REPO=$(cd -P "$(dirname "$0")/.." && pwd -P)
FIX=$REPO/tests/fixtures/ci-downloads
SCRIPT=$REPO/scripts/check-ci-downloads.sh
ROOT=$(mktemp -d "${TMPDIR:-/tmp}/guidelines-ci-downloads-test.XXXXXX") || exit 1
trap 'rm -rf "$ROOT"' EXIT INT TERM
FAILS=0
OUT=$ROOT/out
RC=0

pass() { printf 'PASS %s\n' "$1"; }
fail() {
	printf 'FAIL %s\n' "$1"
	FAILS=$((FAILS + 1))
}
# check DESC CMD...: PASS if CMD succeeds.
check() {
	_desc=$1
	shift
	if "$@"; then pass "$_desc"; else fail "$_desc"; fi
}
says() { grep -F -q -- "$1" "$OUT"; }
not_says() { ! says "$1"; }
rc_is() { [ "$RC" -eq "$1" ]; }

# run ARGS...: run the script in the current directory; output in $OUT, status in $RC.
run() {
	sh "$SCRIPT" "$@" >"$OUT" 2>&1
	RC=$?
}

# --- The real past mistake and its fix -------------------------------------
run "$FIX/bad.yml"
check "bad.yml fails" rc_is 1
check "bad.yml: names line 75" says "bad.yml:75 downloads a tool at run time"
check "bad.yml: names the fix" says "runner image (pyck-ai/baseimages all-in-one)"
check "bad.yml: names the marker" says '# ci-download-ok: <reason>'
check "bad.yml: reports only the curl line" [ "$(grep -c 'downloads a tool' "$OUT")" -eq 1 ]
run "$FIX/good.yml"
check "good.yml passes" rc_is 0
run "$FIX"
check "a directory scan finds bad.yml" rc_is 1

# --- Line shapes, in a scratch workflow directory --------------------------
W=$ROOT/shapes
mkdir -p "$W"
shape() { # shape NAME LINE...: write a workflow with the lines as run lines
	_f=$W/$1.yml
	shift
	printf 'jobs:\n  a:\n    steps:\n      - run: |\n' >"$_f"
	for _l in "$@"; do printf '          %s\n' "$_l" >>"$_f"; done
}
flags() { run "$W/$1.yml"; rc_is 1; }
passes() { run "$W/$1.yml"; rc_is 0; }

shape curl 'curl -fsSL https://example.com/tool.tgz -o tool.tgz'
check "curl with an https URL fails" flags curl
shape wget 'wget http://example.com/tool.tgz'
check "wget with an http URL fails" flags wget
shape pipe 'curl -fsSL https://example.com/install.sh | bash'
check "curl | bash fails" flags pipe
shape wgetpipe 'wget -qO- https://example.com/install.sh | sh'
check "wget -O- | sh fails" flags wgetpipe
shape quoted 'curl -fsSL "https://example.com/x"'
check "a quoted URL fails" flags quoted
# shellcheck disable=SC1003 # the lines end in a literal backslash on purpose
shape cont 'curl -fsSL \' '  -o tool.tgz \' '  https://example.com/tool.tgz'
check "a URL on a continuation line fails" flags cont
run "$W/cont.yml"
check "a continued command is reported at its first line" says "cont.yml:5 downloads"
shape mixed 'curl -fsS http://localhost:8080/health && curl -fsS https://example.com/x'
check "a remote URL after a loopback one fails" flags mixed
shape localhost 'curl -fsS http://localhost:8080/health'
check "localhost passes" passes localhost
shape loop4 'curl -fsS http://127.0.0.1:9000/ready'
check "127.0.0.1 passes" passes loop4
shape loop6 'wget -qO- http://[::1]:9000/ready'
check "[::1] passes" passes loop6
shape lookalike 'curl -fsS http://localhost.example.com/x'
check "a host that only starts with localhost fails" flags lookalike
# shellcheck disable=SC2016 # "$URL" must reach the workflow file unexpanded
shape novar 'curl -fsS "$URL" -o tool'
check "a URL in a variable is not seen" passes novar
shape nocurl 'echo see https://example.com/docs'
check "a URL without curl or wget passes" passes nocurl
shape word 'mycurl-wrapper https://example.com/x'
check "a word that only contains curl passes" passes word
shape api 'curl -fsS https://api.github.com/repos/o/r'
check "api.github.com is not allowlisted" flags api
printf 'jobs:\n  a:\n    steps:\n      # curl https://example.com/old.sh | bash\n      - run: echo ok\n' >"$W/comment.yml"
check "a comment-only line passes" passes comment
printf 'jobs:\n  a:\n    steps:\n      - run: curl -fsS https://example.com/x -o x # ci-download-ok: pinned fixture for the test\n' >"$W/marked.yml"
check "a marker with a reason passes" passes marked
printf 'jobs:\n  a:\n    steps:\n      - run: curl -fsS https://example.com/x -o x # ci-download-ok:\n' >"$W/noreason.yml"
check "a marker without a reason fails" flags noreason
check "a marker without a reason is named" says "marker without a reason"
printf 'jobs:\n  a:\n    steps:\n      - run: curl -fsS https://example.com/x -o x # ci-download-ok\n' >"$W/nocolon.yml"
check "a marker without a colon fails" flags nocolon
printf 'jobs:\n  a:\n    steps:\n      # ci-download-ok: not on the curl line\n      - run: curl -fsS https://example.com/x -o x\n' >"$W/otherline.yml"
check "a marker on another line does not count" flags otherline
printf 'on: push\n' >"$W/plain.yaml"
check "a .yaml file is scanned" run "$W/plain.yaml"
run "$W/curl.yml" "$W/plain.yaml"
check "several files are scanned together" rc_is 1

# --- Usage ------------------------------------------------------------------
run --help
check "--help exits 0" rc_is 0
check "--help explains added-lines mode" says "added-lines mode"
check "--help explains the full scan" says "full scan"
run --bogus
check "an unknown option exits 2" rc_is 2
run "$ROOT/missing.yml"
check "a missing path exits 2" rc_is 2
run --base
check "--base without a ref exits 2" rc_is 2

# --- Defaults: .github/workflows --------------------------------------------
D=$ROOT/default
mkdir -p "$D/.github/workflows"
cp "$FIX/bad.yml" "$D/.github/workflows/ci.yml"
(cd "$D" && sh "$SCRIPT") >"$OUT" 2>&1
RC=$?
check "no argument scans .github/workflows" rc_is 1
check "no argument: relative path in the message" says ".github/workflows/ci.yml:75 downloads"

# --- Added-lines mode in a throwaway repository -----------------------------
G=$ROOT/repo
mkdir -p "$G/.github/workflows"
cd "$G" || exit 1
git init -q -b main . >/dev/null 2>&1 || git init -q . >/dev/null 2>&1
git config user.email t@example.com
git config user.name t
git config commit.gpgsign false
cp "$FIX/bad.yml" .github/workflows/ci.yml
git add . && git commit -q -m old
git branch -q -M main 2>/dev/null
git checkout -q -b change

run --base main
check "no change: an old hit does not fail" rc_is 0
check "no change: says added-lines mode" says "(added-lines mode, base main)"
run
check "full scan of the same tree: the old hit fails" rc_is 1

# An unrelated line added next to the old hit.
printf '# note\n' >>.github/workflows/ci.yml
run --base main
check "an unrelated added line: the old hit still does not fail" rc_is 0

# A new hit added to the old file, committed.
printf '  extra:\n    steps:\n      - run: wget -qO- https://example.com/new.sh | sh\n' >>.github/workflows/ci.yml
git commit -q -am "add a download"
run --base main
check "an added hit fails" rc_is 1
check "an added hit is named at its line" says "ci.yml:$(($(wc -l <.github/workflows/ci.yml))) downloads"
check "the old hit is not named" not_says "ci.yml:75"
check "CI_DOWNLOAD_BASE works like --base" sh -c "CI_DOWNLOAD_BASE=main sh '$SCRIPT' >/dev/null 2>&1; [ \$? -eq 1 ]"

# A new file with a hit, untracked.
git reset -q --hard main
printf 'jobs:\n  a:\n    steps:\n      - run: curl -fsS https://example.com/x | bash\n' >.github/workflows/new.yml
run --base main
check "an untracked new file with a hit fails" rc_is 1
check "the new file is named" says "new.yml:4 downloads"
git add . && git commit -q -m "new workflow"
run --base main
check "a committed new file with a hit fails" rc_is 1

# Editing the old hit line itself counts as adding it.
git reset -q --hard main
awk 'NR == 75 { sub(/v0\.11\.0/, "v0.11.1") } { print }' "$FIX/bad.yml" >.github/workflows/ci.yml
git commit -q -am "bump the download"
run --base main
check "a changed hit line fails" rc_is 1
check "a changed hit line is named" says "ci.yml:75 downloads"

# A marker added to the old hit line.
git reset -q --hard main
awk 'NR == 75 { $0 = $0 " # ci-download-ok: temporary, tracked in an issue" } { print }' "$FIX/bad.yml" >.github/workflows/ci.yml
git commit -q -am "mark it"
run --base main
check "marking the old hit passes" rc_is 0

# Unknown base.
run --base no-such-ref
check "an unknown base exits 2" rc_is 2

if [ "$FAILS" -gt 0 ]; then
	printf '%s check(s) failed\n' "$FAILS"
	exit 1
fi
echo "all checks passed"
