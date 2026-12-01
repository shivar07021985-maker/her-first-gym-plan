# Google Flow (Veo) prompt pack

One clip per exercise. Use the **same settings and the same style reference** for every clip so
the set looks consistent. After generating, put the MP4s in `flow/raw/` named exactly as the
file names below (for example `legPress.mp4`) and run `node tools/process-flow-clips.mjs`.

## Settings in Flow

- Model: Veo 3 (Quality) for the test clip; Veo 3 Fast is fine for the rest if the look holds.
- Aspect ratio: 16:9 (the processing script crops to square around the figure).
- Duration: 8 s.
- Camera: fixed. No camera moves. No text, no captions, no music.
- Audio: off (the app mutes it anyway).
- Style reference: save the greyscale anatomical bench-press image you sent me as
  `flow/style-reference.png` and add it as an ingredient/reference frame in Flow for every
  clip, so all clips share the same figure and look.

## Shared style block

Paste this at the start of every prompt:

> 3D anatomical fitness illustration, clean medical render style. A female figure with smooth
> light grey semi-transparent skin showing the muscle anatomy beneath, like an écorché model.
> The working muscles are highlighted in bright red; all other muscles are pale grey. Plain
> white studio background with a soft shadow on the floor, even soft lighting, no clutter.
> Fixed camera, no camera movement, no text, no logo. The movement is slow and controlled,
> about 2 seconds down and 2 seconds up, and the clip starts and ends in the same position
> so it loops.

Then add the exercise block.

## Exercise prompts

### treadmill.mp4 — Incline treadmill walk
Side view. The figure walks steadily on a treadmill whose deck is tilted slightly uphill,
posture tall, eyes forward, arms swinging naturally, hands not touching the rails.
Highlighted red muscles: calves and front of thighs (quadriceps). Continuous walking loop.

### catCow.mp4 — Cat-cow
Side view. The figure is on hands and knees on a mat, hands under shoulders, knees under hips.
Slowly rounds the whole back upward into a cat stretch with the head tucked down, then slowly
lets the belly drop and lifts the head into a cow stretch, then returns to neutral.
Highlighted red muscles: the muscles along the spine and the abdominals.

### childsPose.mp4 — Child's pose
Side view, slightly elevated. The figure kneels on a mat, sits the hips back onto the heels,
arms stretched forward along the floor, forehead resting down, and breathes slowly, ribs
gently expanding and relaxing. Almost still. Highlighted red muscles: lower back.

### openBook.mp4 — Open book
Three-quarter view from above. The figure lies on her left side on a mat, knees bent and
stacked, both arms straight out in front with palms together. The top arm lifts and sweeps in
an arc over the body to the other side, the head follows the hand, the knees stay together on
the floor, then the arm returns. Highlighted red muscles: mid back and chest.

### hipFlexorStretch.mp4 — Half-kneeling hip flexor stretch
Side view. The figure kneels on one knee on a mat with the other foot flat in front, knee bent
at ninety degrees, torso upright and hands on the front thigh. She tucks the pelvis under and
shifts the hips gently forward, holds, then returns. Highlighted red muscles: the front of the
hip and thigh of the kneeling leg (hip flexors).

### ninetyNinety.mp4 — 90/90 hip switches
Three-quarter view from above. The figure sits on a mat with one shin in front and one shin to
the side, both knees bent at ninety degrees, chest tall, hands on the floor behind her.
Slowly she rotates both knees over to the other side so the legs mirror, then back.
Highlighted red muscles: glutes and the sides of the hips.

### hamstringStretch.mp4 — Lying hamstring stretch
Side view. The figure lies on her back on a mat, one leg flat on the floor, the other leg
raised straight up with a towel looped around the foot held in both hands. She gently pulls
the leg a little closer, holds, and releases. Highlighted red muscles: the back of the raised
thigh (hamstrings).

### ankleRocks.mp4 — Ankle rocks
Side view. The figure stands facing a wall, hands on the wall, one foot forward close to the
wall. She drives the front knee forward toward the wall while the heel stays flat on the
floor, then rocks back. Repeats slowly. Highlighted red muscles: the calf of the front leg.

### wallSlides.mp4 — Wall slides
Front view. The figure stands with her back, head and arms against a wall, elbows bent at
ninety degrees, forearms against the wall in a goalpost shape. She slides both arms straight
up the wall keeping wrists and elbows in contact, then slides back down and squeezes the
shoulder blades. Highlighted red muscles: shoulders and upper back.

### deepSquatHold.mp4 — Supported deep squat
Side view. The figure holds a vertical pole with both hands, feet a little wider than hip
width, toes slightly out. She sits all the way down into a deep squat, heels flat, elbows
gently pressing the knees out, holds the bottom, then stands up. Highlighted red muscles:
thighs and glutes.

### legPress.mp4 — Leg press
Side view. The figure sits reclined in a leg press machine, back and hips on the pad, feet
flat and hip-width on the platform. She lowers the platform slowly by bending the knees to
about ninety degrees, lower back staying on the pad, then pushes it back up without locking
the knees. Highlighted red muscles: front of thighs (quadriceps) and glutes.

### latPulldown.mp4 — Lat pulldown
Front view. The figure sits at a lat pulldown machine, thighs under the pad, hands gripping
the wide bar overhead. She pulls the bar down to the upper chest with the elbows travelling
down and back, pauses, then lets the bar rise slowly to a full stretch. Highlighted red
muscles: the large back muscles (latissimus dorsi) and biceps.

### legCurl.mp4 — Seated leg curl
Side view. The figure sits in a seated leg curl machine, back against the pad, the roller pad
above the ankles, legs extended forward. She curls the heels down and back under the seat,
pauses, then returns slowly. Highlighted red muscles: the back of the thighs (hamstrings).

### chestPress.mp4 — Chest press machine
Side view. The figure sits upright in a chest press machine with handles at mid-chest height.
She pushes the handles forward until the arms are nearly straight, then returns slowly until a
light stretch across the chest. Highlighted red muscles: chest and triceps.

### gluteBridge.mp4 — Glute bridge
Side view. The figure lies on her back on a mat, knees bent, feet flat near the hips, arms at
her sides. She pushes through the heels and lifts the hips until the body forms a straight
line from shoulders to knees, squeezes at the top, then lowers slowly. Highlighted red
muscles: glutes and hamstrings.

### deadBug.mp4 — Dead bug
Side view, slightly elevated. The figure lies on her back on a mat with both arms pointing
to the ceiling and both knees bent over the hips. She slowly lowers the right arm overhead
and the left leg toward the floor at the same time, lower back pressed into the mat, then
returns, then the other side. Highlighted red muscles: abdominals.

### boxSquat.mp4 — Box squat to bench
Side view. The figure stands in front of a flat bench, feet shoulder width, toes slightly
out, arms out in front. She pushes the hips back and sits down slowly with the chest up
until she lightly touches the bench, then stands up by pushing the floor away. Bodyweight
only, no barbell. Highlighted red muscles: thighs and glutes.

### cableRow.mp4 — Seated cable row
Side view. The figure sits on a low row cable machine, feet on the footplate, knees slightly
bent, chest up, holding a V handle with arms long. She pulls the handle to the belly button
with the elbows close to the sides, squeezes the shoulder blades, then returns slowly.
Highlighted red muscles: mid back and biceps.

### hipAbductor.mp4 — Hip abductor machine
Front view. The figure sits in a hip abductor machine, back against the pad, knees together
against the outer pads. She pushes the knees apart slowly against the pads, pauses at the
widest point, then returns slowly. Highlighted red muscles: the outer hips (gluteus medius).

### shoulderPress.mp4 — Shoulder press machine
Front view. The figure sits in a shoulder press machine, back against the pad, handles at
about ear height. She presses the handles straight up without locking the elbows hard, then
lowers slowly to ear height. Highlighted red muscles: shoulders (deltoids) and triceps.

### inclinePushup.mp4 — Incline push-up on a bar
Side view. The figure holds a horizontal bar fixed at chest height with hands slightly wider
than shoulders, body in a straight line leaning toward the bar, feet on the floor. She lowers
the chest to the bar slowly with elbows about forty-five degrees from the body, then pushes
back up. Highlighted red muscles: chest, shoulders and triceps.

### birdDog.mp4 — Bird dog
Side view. The figure is on hands and knees on a mat with a flat back. She slowly reaches the
right arm straight forward and the left leg straight back at the same time, holds steady,
then returns and does the other side. Highlighted red muscles: lower back and glutes.

### hipHinge.mp4 — Hip hinge with a stick
Side view. The figure stands holding a light wooden stick vertically along her back so it
touches the back of the head, the upper back and the tailbone. She pushes the hips back with
soft knees and a straight back, leaning the torso forward while all three points stay in
contact with the stick, then squeezes the glutes to stand tall. Highlighted red muscles:
glutes and hamstrings.

## Checking a clip before you keep it

- The movement matches the description (right joints bend, right direction).
- Two arms, two legs, hands and feet look normal through the whole clip.
- The red muscles are the ones named.
- Camera does not move and nothing else is in the scene.
- The first and last second look alike (makes the loop clean).

If one of these fails, regenerate with the same prompt; small wording changes usually
do not help as much as a re-roll.
