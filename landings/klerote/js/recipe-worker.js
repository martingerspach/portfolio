/* The gestures of a sheet, worked out beside the page: same file, same numbers, same sheet. */
importScripts('klerote-core.js', 'recipe.js');
onmessage = function (e) { var j = e.data; KleroteRecipe.recipe(KleroteCore, j.key, j.n, j.out, j.opt).then(function (R) { postMessage({ i: j.i, R: R }); }, function (x) { postMessage({ i: j.i, no: String(x) }); }); };
