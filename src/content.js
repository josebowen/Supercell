// Teaching text and sources.
export const CONF = ['Guessing', 'Fairly sure', 'Very sure'];
export const GO = ['How bright and heavy the rain looks', 'How red and green line up with the radar', 'How fast the wind is, in any direction', 'The hook in the shape of the rain'];
export const U = { warn: 'https://training.weather.gov/wdtd/courses/rac/documentation/rac-warn-method.pdf', dop: 'https://nssl.noaa.gov/publications/dopplerguide/chapter4.php', jet: 'https://noaa.gov/node/10876', spot: 'https://www.weather.gov/spotterguide/supercell2', bunk: 'https://training.weather.gov/wdtd/courses/rac/severe/hodograph-storm-motion/story_content/external_files/Bunkers.pdf', pct: 'https://webarchive.library.unt.edu/web/20170124230645/http://www.nssl.noaa.gov/education/svrwx101/tornadoes/types', tor: 'https://nssl.noaa.gov/education/svrwx101/tornadoes', ecd: 'https://doi.org/10.1002/j.2333-8504.2003.tb01908.x', site: 'https://weteachwithai.com/vibe-coding/' };
export const L = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
export const WHAT = {
  spin: { h: 'Strong rotation', p: 'Toward and away sit side by side at the same distance from the radar. The air is turning.' },
  broad: { h: 'Weak rotation', p: 'The colors sit side by side, but the winds are slow and spread wide. Worth watching.' },
  burst: { h: 'Winds spreading out', p: 'Toward is on the near side and away is on the far side, along the beam. Cold air is hitting the ground and spreading. This storm has the heaviest rain on the map.' },
};
export const HINTA = ['Green air is coming toward the radar. Red air is going away. For each storm, ask where the green sits and where the red sits.', 'Look along the white line from the radar. Turning air puts the two colors side by side across that line. Spreading air puts one behind the other along it.'];
export const HINTW = ['The dots show where your storm was 15, 10 and 5 minutes ago. Is it going the same way as the other two storms?', 'Run a line through the dots and keep going. Each gap is 5 minutes, so 30 minutes is six gaps.'];
export const CALLER = 'It has been twenty minutes and nothing has touched down. I have a gym full of angry people. Can I tell them it was a false alarm?';
export const RUBRIC = ['2 points: answers from evidence. The warning rests on strong rotation, and the question is whether that rotation is still there, not whether a tornado has been seen.', '2 points: explains the uncertainty in plain words and gives a clear instruction, such as stay until the warning ends or is cancelled'];
export const HOW = `
<h2 id="mh" tabindex="-1">How this could work as an exam</h2>
<p>Start with the claim you want to make about a student. Then ask what the student would have to do for you to believe it. This is the logic of evidence-centered design (${L('Mislevy, Almond and Lukas, 2003', U.ecd)}).</p>
<table><thead><tr><th>The claim</th><th>What the student does here</th><th>What counts as evidence</th></tr></thead><tbody>
<tr><td>Can read Doppler wind</td><td>Sorts three storms and measures the rotation in one</td><td>The call for each storm, and how close the pins are to the strongest winds</td></tr>
<tr><td>Can turn a reading into a decision</td><td>Draws a warning for the next 30 minutes</td><td>How much of the storm's path it covers, and how much land it covers that it did not need to</td></tr>
<tr><td>Can judge someone else's work</td><td>Reviews a trainee's warning, which is sometimes fine</td><td>Naming the fault and the town left out</td></tr>
<tr><td>Can explain uncertainty</td><td>Answers a county emergency manager who wants to cancel</td><td>Read by the instructor with a rubric</td></tr></tbody></table>
<h3>What makes it more than a quiz</h3>
<ul><li>The student works on the data. The pins and the box are placed by hand, and there are many good answers.</li><li>The score rests on the evidence the student had. It does not depend on whether a tornado happened.</li><li>The exam code builds the storms, the towns and the trainee's mistake. The same code rebuilds the same exam.</li><li>The instructor gets a map of the student's warning and three questions to ask in person.</li></ul>
<h3>What this page cannot do</h3>
<ul><li>It is not secure. The model and the scoring run in the browser.</li><li>It does not know who is at the keyboard.</li><li>Its reliability as a test has not been studied.</li></ul>
<h3>What a real one needs</h3>
<ol><li>Put the version, the key and the scoring on a server.</li><li>Give it in a supervised room and connect it to the LMS.</li><li>Offer an equal alternative for students who cannot use a color map, for example a table of wind readings.</li><li>Have faculty who teach meteorology check the storms and cutoffs, then pilot it. Real archived radar cases would be the next step.</li></ol>`;
export const ABOUT = `
<h2 id="mh" tabindex="-1">About Supercell</h2>
<p>A faculty demo about reading wind and deciding under uncertainty. It can coach or examine. Built with AI (Claude, Anthropic) for José Antonio Bowen, ${L('weteachwithai.com', U.site)}. It is not a product of the National Weather Service and must not be used for real weather decisions.</p>
<h3>What is real</h3>
<ul><li>Green is wind toward the radar and red is wind away. A tight pair of the two means strong rotation (${L('NOAA JetStream', U.jet)}).</li><li>Rotation shows the two peaks side by side across the beam, toward on the left. Spreading wind shows toward on the near side and away on the far side (${L('NSSL Doppler guide, chapter 4', U.dop)}).</li><li>Rotation speed is half the difference between the two peaks. At 30 knots or more, in an environment that supports tornadoes, a tornado warning is likely needed (${L('National Weather Service warning decision training', U.warn)}).</li><li>The rain falls ahead of the updraft, and a tornado usually forms near the wall cloud at the back edge (${L('NWS spotter guide', U.spot)}).</li><li>Many rotating storms move to the right of the steering wind (${L('Bunkers and others, 2000', U.bunk)}).</li><li>As few as 20 percent of supercells produce tornadoes (${L('NSSL, archived 2017', U.pct)}). Why some do and others do not is still being studied (${L('NSSL', U.tor)}).</li></ul>
<h3>What is computed</h3>
<p>Each storm is a field of wind and rain. The radar picture is sampled from that field beam by beam, 720 beams with a reading every quarter of a kilometer, so what you see is what the numbers say. The answers come from the same numbers.</p>
<h3>What is simplified</h3>
<p>The county, the towns and the storms are invented. The storms are idealized, with less clutter than real radar. A real forecaster looks at many heights, at the environment and at spotter reports. Here you are told that the environment supports tornadoes. The clouds, the tornado and its size are drawn for looks and are not a simulation of airflow. Point values and size limits for the warning were chosen for this demo. No meteorologist has reviewed it.</p>
<h3>How it was made</h3>
<p>Everything you see was written as code. No 3D models, photographs or recordings were downloaded. The sound is synthesized. The typeface is Overpass, under the SIL Open Font License.</p>
<h3>Privacy</h3><p>No tracking. No accounts. Nothing you type leaves the page. The page loads once and then needs no connection.</p>`;
