#!/bin/sh
# Fail when a GitHub Actions workflow downloads a tool at run time.
#
# A CI job should use the tools its runner image carries (pyck-ai/baseimages
# all-in-one) and download nothing: a download on every run is slow, flaky
# (the host can be down or rate limited) and runs code nobody reviewed with the
# job's permissions. A real exception carries `# ci-download-ok: <reason>` on
# the same line; there is no allowlist of hosts.
#
# Usage:
#
#   sh scripts/check-ci-downloads.sh [--base REF] [FILE|DIR ...]
#
# FILE or DIR: what to scan; default .github/workflows. A DIR is scanned one
# level deep for *.yml and *.yaml. Paths are relative to the working directory.
#
# Two modes:
#
#   full scan (no base)   every hit in every scanned file is reported. For
#                         local use, and for a repository with no hits yet.
#   added-lines mode      with --base REF (or the environment variable
#                         CI_DOWNLOAD_BASE), only hits on lines the change
#                         ADDS are reported: lines that differ between the
#                         merge base of REF and HEAD and the working tree, and
#                         every line of an untracked file. A repository with
#                         old hits can enable the check at once and fix them
#                         later. Needs git and enough history to find the merge
#                         base (in CI: fetch-depth: 0, or fetch the base branch).
#
# A hit is a logical line (physical lines joined at a trailing backslash) that
# has `curl` or `wget` and a literal http:// or https:// URL that is not
# loopback (localhost, 127.0.0.1, [::1]); this includes `curl ... | bash` and
# `wget -O- ... | sh`. A URL held in a variable is not seen; neither is a
# download by another tool. Comment-only lines are skipped.
#
# A real exception is marked on the SAME logical line, with a reason:
#
#   run: curl -fsS https://example.com/x # ci-download-ok: <reason>
#
# A marker without a reason fails. There is no global allowlist: each exception
# is marked on its own line, so a reviewer sees it in the diff.
#
# Exit status: 0 clean, 1 hits (or a marker without a reason), 2 usage error.

set -eu
LC_ALL=C
export LC_ALL

usage() {
	sed -n '2,/^# Exit status/p' "$0" | sed 's/^# \{0,1\}//'
}

die() {
	echo "check-ci-downloads: $*" >&2
	exit 2
}

base=${CI_DOWNLOAD_BASE:-}
while [ $# -gt 0 ]; do
	case $1 in
	-h | --help)
		usage
		exit 0
		;;
	--base)
		[ $# -ge 2 ] || die "--base needs a ref (see --help)"
		base=$2
		shift 2
		;;
	--base=*)
		base=${1#--base=}
		shift
		;;
	--)
		shift
		break
		;;
	-*) die "unknown option $1 (see --help)" ;;
	*) break ;;
	esac
done
[ $# -gt 0 ] || set -- .github/workflows

tmp=$(mktemp -d "${TMPDIR:-/tmp}/check-ci-downloads.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
trap 'exit 1' HUP INT TERM

# The files to scan, one per line, without a leading ./.
: >"$tmp/files"
for t in "$@"; do
	if [ -d "$t" ]; then
		find "$t" -maxdepth 1 -type f \( -name '*.yml' -o -name '*.yaml' \) >>"$tmp/files"
	elif [ -f "$t" ]; then
		echo "$t" >>"$tmp/files"
	else
		die "$t is not a file or directory; run from the repository root"
	fi
done
sed 's|^\./||' "$tmp/files" | sort -u >"$tmp/files.sorted"

# $tmp/added: "path<TAB>line" for each added line, "path<TAB>*" for a whole file.
: >"$tmp/added"
mode=full
if [ -n "$base" ]; then
	mode=added
	git rev-parse --is-inside-work-tree >/dev/null 2>&1 || die "--base needs a git work tree"
	mb=$(git merge-base "$base" HEAD 2>/dev/null) ||
		die "no merge base of $base and HEAD; fetch the base branch with enough history (CI: fetch-depth: 0)"
	git -c core.quotePath=false diff -U0 --no-color --no-ext-diff --relative \
		--src-prefix=a/ --dst-prefix=b/ "$mb" -- "$@" |
		awk '
			/^diff --git / { f = ""; hdr = 1; next }
			hdr && /^\+\+\+ / {
				f = substr($0, 5)
				if (f == "/dev/null") f = ""; else sub(/^b\//, "", f)
				next
			}
			/^@@ / {
				hdr = 0
				if (f == "") next
				h = $3; sub(/^\+/, "", h)
				n = split(h, p, ",")
				s = p[1]; c = (n > 1) ? p[2] : 1
				for (i = 0; i < c; i++) print f "\t" (s + i)
			}' >>"$tmp/added"
	git -c core.quotePath=false ls-files --others --exclude-standard -- "$@" |
		awk '{ print $0 "\t*" }' >>"$tmp/added"
fi

n=0
: >"$tmp/hits"
while IFS= read -r f; do
	n=$((n + 1))
	awk -v file="$f" -v mode="$mode" -v addedfile="$tmp/added" '
		BEGIN {
			if (mode == "added")
				while ((getline l < addedfile) > 0) { split(l, a, "\t"); added[a[1] SUBSEP a[2]] = 1 }
			buf = ""
		}
		function isadded(ln) {
			return mode == "full" || ((file SUBSEP ln) in added) || ((file SUBSEP "*") in added)
		}
		function judge(s,    rest, url, remote) {
			if (!anyadded) return
			if (s ~ /ci-download-ok/ && s !~ /#[ \t]*ci-download-ok:[ \t]*[^ \t]/) {
				print "marker\t" file "\t" start "\t"
				return
			}
			if (s !~ /(^|[^A-Za-z0-9_.-])(curl|wget)([^A-Za-z0-9_.-]|$)/) return
			rest = s; remote = ""
			while (match(rest, /[Hh][Tt][Tt][Pp][Ss]?:\/\/[^ \t"\047`<>)|;&]*/)) {
				url = substr(rest, RSTART, RLENGTH)
				rest = substr(rest, RSTART + RLENGTH)
				if (tolower(url) !~ /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:\/?#]|$)/) { remote = url; break }
			}
			if (remote == "") return
			if (s ~ /#[ \t]*ci-download-ok:[ \t]*[^ \t]/) return
			print "hit\t" file "\t" start "\t" remote
		}
		{
			line = $0; sub(/\r$/, "", line)
			if (buf == "") {
				if (line ~ /^[ \t]*#/) next
				start = FNR; anyadded = 0
			}
			if (isadded(FNR)) anyadded = 1
			if (line ~ /\\$/) { buf = buf substr(line, 1, length(line) - 1) " "; next }
			judge(buf line)
			buf = ""
		}
		END { if (buf != "") judge(buf) }
	' "$f" >>"$tmp/hits"
done <"$tmp/files.sorted"

modename="full scan"
[ "$mode" = added ] && modename="added-lines mode, base $base"
nhits=$(wc -l <"$tmp/hits" | tr -d ' ')
if [ "$nhits" -gt 0 ]; then
	echo "check-ci-downloads: $nhits problem(s) ($modename):" >&2
	while IFS="	" read -r kind f line url; do
		case $kind in
		hit)
			echo "  $f:$line downloads a tool at run time ($url). Put the tool into the runner image (pyck-ai/baseimages all-in-one) and use the version on PATH, or mark a real exception on this line with \`# ci-download-ok: <reason>\`." >&2
			;;
		marker)
			echo "  $f:$line has a \`ci-download-ok\` marker without a reason. Write \`# ci-download-ok: <reason>\`, or remove the marker and use the tool from the runner image." >&2
			;;
		esac
	done <"$tmp/hits"
	exit 1
fi
echo "check-ci-downloads: $n file(s) scanned ($modename), no downloads"
