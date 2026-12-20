// Current four-world capture and navigation checks.
if(process.argv.includes('--perf')){
 process.argv[2]='sample'
 await import('./tour.mjs')
}else await import('./journey.mjs')
