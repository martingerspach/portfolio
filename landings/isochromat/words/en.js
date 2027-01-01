/* Every word of the page in English, and only here. index.html is filled from `page` and `names` by tools/words.py; the rest is written by site.js.
   {x} is filled in by the page. "one|many": the first form is for a single one. To add a language: copy this file, translate, list it in site.js. */
export default {
  code: 'en', title: 'Isochromat: see which part will break',
  description: 'Isochromat is a camera with a polarising filter for production lines. It measures the stress locked in every clear part and pulls the ones that would break.',
  comma: false,                                                                         // 6.0, not 6,0
  one: n => n === 1,
  /* sentences written in the page, by their data-t */
  page: {
    skip: 'Skip to content', cta: 'Send us a part', 'nav.station': 'Inspection', 'nav.install': 'Installation', 'nav.price': 'Price',
    h1: 'See which part<br>will break', lead: 'Isochromat is a camera with a polarising filter. It measures the stress locked in every clear part on your line and pulls the ones that would break.',
    h2bare: 'Without the filter<br>nothing shows', bare: 'These are the same glasses in plain light. The stress inside only appears in polarised light.',
    h2line: 'Every part is measured as it passes', line: 'You set the limit. Any part over it is blown off the belt before packing.',
    'tab.live': 'Live', 'tab.pulled': 'Pulled', 'tab.causes': 'Causes', 'tab.report': 'Report', line3: 'Example: safety glasses on line\u00a03',
    frame: 'Pair', limit: 'Limit', cooling: 'Cooling time', seconds: 's', print: 'Print the report',
    stamp: 'Sample report for 29 December 2026',
    h2rig: 'It fits on the line<br>you already have', rig: 'We clamp it to your conveyor in a day. Nothing is welded and the line keeps its speed.',
    'need.power': '100\u00a0to\u00a0240\u00a0V, 300\u00a0W', 'need.signal': '24\u00a0V signal to your PLC', 'need.air': '6\u00a0bar compressed air', 'need.belt': 'Needs a 60\u00a0mm gap between two belts', 'rig.note': 'Dimensions in millimetres', 'rig.jet': 'Air jet', 'rig.bin': 'Bin',
    h2price: '$1,500 a month<br>for each line', hour: 'The camera, software and installation are included. Here are ten minutes of output: 200\u00a0pairs with 5 pulled.', 'price.note': 'Example price for a fictional product',
    h2part: 'Which part <br>don’t you trust?', legend: 'Choose a part', 'p.bottle': 'Bottle', 'p.glasses': 'Safety glasses', 'p.lens': 'Lens', 'p.syringe': 'Syringe', 'p.phone': 'Phone screen', 'p.other': 'Something else',
    box: 'We post you a box. Put three samples in it and send it back. The analysis is free and takes five working days.',
    mail: 'Your work email', ask: 'Request a box', sample: 'See a sample report', credit: 'A fictional product by Martin Gerspach'
  },
  /* names and descriptions no one sees on screen, by their data-n */
  names: {
    brand: 'Isochromat, top of the page', nav: 'Sections', foot: 'Footer', lang: 'Language', hero: 'Close-up of the bridge of clear safety glasses between two polarising filters. The plastic glows silver. Bands of colour tighten around one point beside the nose.',
    bare: 'The same glasses in plain light. The plastic is clear and no fault shows.', tabs: 'Inspection station', scope: 'Safety glasses pass under the camera one by one. Pair 0417 shows tight rings beside the nose.', limit: 'Stress limit', proofs: 'Pulled pairs', row: 'Latest pairs measured',
    rig: 'Side view and top view of the camera gantry clamped to a conveyor. The camera hangs 160 millimetres above the belt. The light shines up through a 60 millimetre gap between two belts. The air jet stands 320 millimetres further on and faces a bin. Only pair 0417 is in colour under the filter.', word: 'Isochromat'
  },
  run: 'Start the line', pause: 'Stop the line', again: 'Replay', againName: 'Replay pair {no} being pulled', none: 'No pair is over this limit.', nobody: 'None pulled for this cause.', lower: 'Lower the limit', mpa: '{v}\u00a0MPa',
  over: '{by}\u00a0MPa over the limit', below: '{by}\u00a0MPa under the limit', at: 'Right at the limit', out: 'Pulled', passed: '{n} passed', pulled: '{n} pulled', slider: '{limit} megapascals, {pulled} of {read} pairs pulled',
  why: { pin: 'The ejector pushed before the bridge had set.', bend: 'The pair was bent as it left the mould.', hot: 'The rims left the mould too hot.', early: 'The mould opened too early.' }, normal: 'Normal for this mould.', calm: 'Cooled for {s}\u00a0s in the mould.', gain: 'None pulled since pair {no}.', old: 'Moulded before the correction.', scene: 'Pair {no} is under the camera. Stress: {mpa}\u00a0MPa. {why}',
  kinds: { early: ['Mould opening', 'Bands surround the rings beside the nose.'], pin: ['Ejector', 'It left tight rings beside the nose.'], bend: ['Demoulding', 'Bands gather across the bridge.'], hot: ['Temperature', 'Bands spread through a whole rim.'] },
  frames: '{n} pair pulled|{n} pairs pulled', see: 'See pair {no}', frame: 'Pair {no}',
  add: 'Add 2\u00a0s', added: 'Added at {time}',
  record: [['Pair', '{no} at {time}'], ['Part', 'Safety glasses in 4.6\u00a0mm polycarbonate'], ['Stress', '{mpa}\u00a0MPa {where}'], ['Limit', '{limit}\u00a0MPa, {result}'], ['Cause', '{cause}'], ['Correction', '{cure}']], isPulled: 'exceeded', isPassed: 'not exceeded', noCause: 'No fault found', more: 'Add 2\u00a0s of cooling', added2: '2\u00a0s of cooling added from pair\u00a0{no}', noCure: 'None',
  where: { pin: 'beside the nose', bend: 'across the bridge', hot: 'at the top of a rim', early: 'beside the nose', none: 'at the top of a rim' },
  times: ['', '1\u00a0×\u00a01.5', '2\u00a0×\u00a01.5', '3\u00a0×\u00a01.5', '4\u00a0×\u00a01.5'], whole: '{times} = {mpa}\u00a0MPa', part: '{times} + {rest} = {mpa}\u00a0MPa', short: 'No dark line below 1.5\u00a0MPa',
  sodium: 'In yellow light each dark line stands for 1.5\u00a0MPa.', last: 'Dark line\u00a0{n} marks the fault.',
  parts: {
    bottle: ['bottle', 'The neck shows colour because it cooled faster than the body.'], glasses: ['safety glasses', 'The ejector pushed too early and left rings beside the nose.'], lens: ['lens', 'Colours fan out from the gate because the part was overpacked.'],
    syringe: ['syringe', 'The tip shows colour because it set before the barrel was full.'], phone: ['phone screen', 'Rings near one corner show the glass was twisted when glued.'], other: ['part', 'The rings in the base of this case show where the plastic was injected.']
  },
  /* from the chosen part to the form (upright phone, phone on its side), then the title of the form */
  toForm: 'Send us your {part}', send: 'Send us your {part}', note: '',
  wait: 'One moment', empty: 'Enter your email address.', wrong: 'Complete the address, as in name@company.com.',
  /* once sent, this one message stands in for the title, the sentence and the field. {part} is the name in `parts` */
  done: { title: 'End of the demo', text: 'This product is fictional, so nothing was sent. In real life an email would ask where to post the box.', again: 'Send another part' },
};
