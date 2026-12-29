# go.sh <n>: freeze the code for this video and render with two workers
n=$1; D=/home/claude/fz_$n; mkdir -p $D; cp *.js *.html *.woff2 package.json $D/; [ -e $D/node_modules ] || cp -r node_modules $D/; cd $D
for w in 0 1; do setsid nohup node ren.js $n $w 2 > r$w.log 2>&1 < /dev/null & done
