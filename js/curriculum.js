import { invertAlgorithm } from './cubeEngine.js';

// Reusable visual masks so learners focus ONLY on the pieces that matter
const MASKS = {
  all: () => true,
  centersOnly: (c) => c.pieceType === 'center',
  edgesOnly: (c) => c.pieceType === 'edge',
  cornersOnly: (c) => c.pieceType === 'corner',
  whiteCrossAndCenters: (c) =>
    c.pieceType === 'center' ||
    (c.pieceType === 'edge' && Object.values(c.faces).includes('W')),
  firstLayerAndCenters: (c) =>
    c.pieceType === 'center' ||
    Object.values(c.faces).includes('W'),
  firstTwoLayers: (c) =>
    c.pieceType === 'center' ||
    !Object.values(c.faces).includes('Y'),
  yellowCrossFocus: (c) =>
    c.pieceType === 'center' ||
    !Object.values(c.faces).includes('Y') ||
    c.pieceType === 'edge',
};

export const UNITS = [
  {
    id: 'u1',
    number: 1,
    colorClass: 'u1',
    title: 'Meet the Cube',
    subtitle: 'Understand how pieces move before memorizing a single formula.',
    lessons: [
      {
        id: 'u1-1',
        title: 'The 3 Secret Piece Types',
        icon: '🧩',
        xp: 20,
        desc: 'Why centers never move, and how to tell edges from corners.',
        steps: [
          {
            type: 'explain',
            title: 'A Rubik\'s Cube isn\'t 54 loose stickers!',
            cubeBadge: 'CENTERS HIGHLIGHTED',
            setup: '',
            mask: MASKS.centersOnly,
            highlight: (c) => c.pieceType === 'center',
            body: `
              <p>Most beginners try to solve the cube <strong>one sticker at a time</strong>—which feels impossible.</p>
              <p>The real secret: you are moving <strong>3D pieces</strong>, not stickers. And the <strong>6 Center pieces</strong> (highlighted on the cube) are bolted to the core—they <strong>never move</strong> relative to each other!</p>
            `,
            why: 'Because Centers never move, they permanently decide which color belongs on each side. The side with the White center will ALWAYS be the White face, and Yellow is always opposite White.',
          },
          {
            type: 'identify',
            title: 'Tap any Center piece',
            cubeBadge: 'INTERACTIVE QUIZ',
            setup: "R U F' L'",
            mask: MASKS.all,
            prompt: 'Drag the cube if you want, then click any 1-color CENTER sticker!',
            validate: ({ cubie }) => cubie.pieceType === 'center',
            successMsg: 'Spot on! Every center has just 1 sticker and stays anchored in the middle of its face.',
            failMsg: 'Almost! That piece has more than 1 sticker. Look for the single square right in the middle of a face.',
          },
          {
            type: 'explain',
            title: 'Edges (2 colors) & Corners (3 colors)',
            cubeBadge: 'EDGES HIGHLIGHTED',
            setup: '',
            mask: MASKS.edgesOnly,
            body: `
              <p>Every other piece on the cube is either an <strong>Edge</strong> or a <strong>Corner</strong>:</p>
              <p>• <strong>12 Edges</strong> sit between centers and have <strong>2 stickers</strong> glued together.<br/>
              • <strong>8 Corners</strong> sit at the 8 tips of the cube and have <strong>3 stickers</strong> glued together.</p>
            `,
            why: 'An Edge can NEVER become a Corner, and a Corner can NEVER move to an Edge spot. Knowing this cuts the puzzle in half!',
          },
          {
            type: 'identify',
            title: 'Tap any Corner piece',
            cubeBadge: 'INTERACTIVE QUIZ',
            setup: "U R' F",
            mask: MASKS.all,
            prompt: 'Click any 3-color CORNER piece on the cube!',
            validate: ({ cubie }) => cubie.pieceType === 'corner',
            successMsg: 'Nice! Corners always sit at the 8 outer tips and carry 3 colors together.',
            failMsg: 'Not quite—count how many colors touch that piece. Corners are at the 8 outer tips with 3 colors!',
          },
          {
            type: 'quiz',
            title: 'Quick Check: Why do we solve layer by layer?',
            cubeBadge: 'CONCEPT CHECK',
            setup: '',
            mask: MASKS.all,
            body: '<p>Instead of solving one color face randomly, we solve the cube in <strong>3 horizontal layers</strong> (Bottom → Middle → Top). Why?</p>',
            options: [
              'Because the 6 Centers never move, solving layer-by-layer keeps side colors lined up with their centers!',
              'Because you can peel the stickers off easier one layer at a time.',
              'Because the top layer solves itself automatically every time.',
            ],
            correctIndex: 0,
            correctFeedback: 'Exactly! Keeping each layer matched to its side centers means you never have to undo your earlier work.',
            wrongFeedback: 'Think about those fixed Centers! Solving layer-by-layer keeps every piece aligned with its matching side center.',
          },
        ],
      },
      {
        id: 'u1-2',
        title: 'Cube Language (R, U, F, L)',
        icon: '🧭',
        xp: 25,
        desc: 'Read simple 1-letter turn names without ever getting confused.',
        steps: [
          {
            type: 'explain',
            title: 'Each face has a 1-letter name',
            cubeBadge: 'WATCH DEMO',
            setup: '',
            demo: "R R' U U'",
            body: `
              <p>Cubers use 1-letter nicknames so moves are easy to read:</p>
              <p><code>R</code> = <strong>Right</strong> face &nbsp;•&nbsp; <code>U</code> = <strong>Up</strong> (top) face<br/>
              <code>F</code> = <strong>Front</strong> face &nbsp;•&nbsp; <code>L</code> = <strong>Left</strong> face</p>
              <p>Click <strong>Watch Demo</strong> to see <code>R</code> (clockwise), <code>R'</code> (backwards), <code>U</code>, and <code>U'</code> in slow motion!</p>
            `,
            why: 'A plain letter (like R) always means turn that face CLOCKWISE as if you were staring straight at it. An apostrophe (R\', pronounced "R prime") simply means turn it COUNTER-CLOCKWISE (undo it!).',
          },
          {
            type: 'practice',
            title: 'Your turn! Try R, then undo it with R\'',
            cubeBadge: 'HANDS-ON DRILL',
            setup: '',
            allowedMoves: ['R', "R'", 'U', "U'"],
            targetMoves: ['R', "R'"],
            body: '<p>Tap <code>R</code> to spin the Right face clockwise (away from you), then tap <code>R\'</code> to bring it right back!</p>',
            why: 'Every move has an exact twin with an apostrophe that undoes it. You can never permanently break the cube!',
          },
          {
            type: 'practice',
            title: 'Now try U and F turns',
            cubeBadge: 'HANDS-ON DRILL',
            setup: '',
            allowedMoves: ['R', "R'", 'U', "U'", 'F', "F'"],
            targetMoves: ['U', 'F', "F'", "U'"],
            body: '<p>Follow the highlighted sequence: turn Top (<code>U</code>), Front (<code>F</code>), then rewind both (<code>F\'</code>, <code>U\'</code>)!</p>',
            why: 'Notice how rewinding moves in reverse order ("put socks on, put shoes on → take shoes off, take socks off") always restores the cube.',
          },
          {
            type: 'quiz',
            title: 'What does F2 mean?',
            cubeBadge: 'NOTATION CHECK',
            setup: '',
            demo: 'F2 F2',
            body: '<p>Sometimes you\'ll see a <strong>2</strong> after a letter, like <code>F2</code> or <code>U2</code>. What does it mean?</p>',
            options: [
              'Turn the Front face 2 quarter-turns (a full 180° flip!)',
              'Turn the Front face twice as fast',
              'Turn two different faces at the same time',
            ],
            correctIndex: 0,
            correctFeedback: 'You got it! A 180° half-turn lands in the exact same spot whether you go clockwise or counter-clockwise.',
            wrongFeedback: 'Hit Watch Demo! F2 is simply two quarter-turns—a clean 180° flip of the Front face.',
          },
        ],
      },
      {
        id: 'u1-3',
        title: 'The Magic 4-Move Trigger',
        icon: '✨',
        xp: 30,
        desc: 'Master R U R\' U\' — the superpower move used throughout the entire solve.',
        steps: [
          {
            type: 'explain',
            title: 'Meet your new best friend: R U R\' U\'',
            cubeBadge: 'THE RIGHT TRIGGER',
            setup: '',
            demo: "R U R' U'",
            body: `
              <p>If you only learn <strong>one pattern</strong> today, make it these 4 moves: <code>R U R' U'</code>.</p>
              <p>Think of it as a rhythm: <strong>Up, Push, Down, Pull</strong>. Hit <strong>Watch Demo</strong> and watch how smooth it feels!</p>
            `,
            why: 'Why is this 4-move loop so famous? Because it swaps and twists just a few pieces on the right side while leaving almost the whole rest of the cube untouched! Even cooler: repeat it 6 times and the cube magically returns to solved.',
          },
          {
            type: 'practice',
            title: 'Execute the Right Trigger once',
            cubeBadge: 'MUSCLE MEMORY',
            setup: '',
            allowedMoves: ['R', "R'", 'U', "U'"],
            targetMoves: ['R', 'U', "R'", "U'"],
            body: '<p>Tap the 4 moves in order: <code>R</code> → <code>U</code> → <code>R\'</code> → <code>U\'</code>.</p>',
            why: 'Don\'t worry about the cube looking scrambled right after—you\'ll use this exact 4-move engine to drop White Corners in AND twist the final Yellow Corners!',
          },
          {
            type: 'practice',
            title: 'Mirror Image: The Left Trigger',
            cubeBadge: 'LEFT HAND',
            setup: '',
            allowedMoves: ['L', "L'", 'U', "U'"],
            targetMoves: ["L'", "U'", 'L', 'U'],
            body: '<p>Now try the exact left-hand mirror: <code>L\'</code> (left up), <code>U\'</code> (push), <code>L</code> (left down), <code>U</code> (pull).</p>',
            why: 'Notice that L\' moves the Left face UP (away from you), just like R moves the Right face UP. Same motion, opposite hand!',
          },
        ],
      },
    ],
  },
  {
    id: 'u2',
    number: 2,
    colorClass: 'u2',
    title: 'The White Cross',
    subtitle: 'Build a rock-solid foundation on the bottom layer.',
    lessons: [
      {
        id: 'u2-1',
        title: 'The Daisy Trick',
        icon: '🌼',
        xp: 25,
        desc: 'Why beginners surround the Yellow center with White edges first.',
        steps: [
          {
            type: 'explain',
            title: 'Step 1: Make a Daisy on top!',
            cubeBadge: 'DAISY PATTERN',
            setup: "F2 R2 B2 L2",
            mask: MASKS.whiteCrossAndCenters,
            body: `
              <p>We keep <strong>Yellow on Top</strong> and <strong>White on Bottom</strong>. Look at the cube: 4 White edges are sitting around the Yellow center—just like white petals on a <strong>Daisy</strong>!</p>
              <p>All other stickers are dimmed so you can see only the centers and white edges.</p>
            `,
            why: 'Why put White edges on Yellow first? Because you DON\'T have to worry about matching side colors yet! You can freely move white edges up to Yellow without breaking anything.',
          },
          {
            type: 'practice',
            title: 'Bring the last White petal up!',
            cubeBadge: 'COMPLETE THE DAISY',
            setup: "F2 R2 B2 L2 R'",
            mask: MASKS.whiteCrossAndCenters,
            allowedMoves: ['R', "R'", 'U', "U'", 'F', "F'"],
            targetMoves: ['R'],
            body: '<p>Three white petals are already around Yellow, and one white edge is waiting on the Right-Front side. One single <code>R</code> turn lifts it right into the Daisy!</p>',
            why: 'Look how easy it is when you only focus on lifting White edges to the top layer—no complicated formulas needed.',
          },
          {
            type: 'quiz',
            title: 'Why build a Daisy before the White Cross?',
            cubeBadge: 'UNDERSTAND THE WHY',
            setup: "F2 R2 B2 L2",
            mask: MASKS.whiteCrossAndCenters,
            body: '<p>What makes the Daisy method so much easier for beginners?</p>',
            options: [
              'It lets you gather all 4 white edges freely, then line up each side color one by one before flipping them down.',
              'Yellow stickers turn white when you spin them fast enough.',
              'It skips the middle layer completely.',
            ],
            correctIndex: 0,
            correctFeedback: 'Bingo! Breaking a hard problem into two tiny, stress-free steps is the secret to solving the cube.',
            wrongFeedback: 'Remember: gathering the 4 white edges on top first means you can line up each side color cleanly before flipping it down!',
          },
        ],
      },
      {
        id: 'u2-2',
        title: 'Match & Flip Down (F2)',
        icon: '⬇️',
        xp: 30,
        desc: 'Turn your Daisy into a perfectly aligned White Cross on the bottom.',
        steps: [
          {
            type: 'explain',
            title: 'Match the side color, then flip F2!',
            cubeBadge: 'WATCH DEMO',
            setup: "F2 U'",
            demo: 'U F2',
            mask: MASKS.whiteCrossAndCenters,
            body: `
              <p>Look at the White-Green petal on top: its Green side isn't lined up with the Green Front center yet.</p>
              <p>Hit <strong>Watch Demo</strong>: we spin <code>U</code> until Green meets Green, then do <code>F2</code> to flip it straight down to the White center!</p>
            `,
            why: 'Spinning U never ruins edges already on the bottom! And once Green touches the Green center, F2 sends the white sticker straight to the bottom while keeping Green locked onto the Green face.',
          },
          {
            type: 'practice',
            title: 'Flip this White-Green edge home!',
            cubeBadge: 'HANDS-ON DRILL',
            setup: "F2 U'",
            mask: MASKS.whiteCrossAndCenters,
            allowedMoves: ['U', "U'", 'F', 'F2', 'R', 'R2'],
            targetMoves: ['U', 'F2'],
            body: '<p>First turn <code>U</code> so the Green sticker lines up with the Green Front center. Then tap <code>F2</code> to flip it down to the White Cross!</p>',
            why: 'Click the "Bottom" camera button afterward if you want to admire your finished White Cross underneath!',
          },
          {
            type: 'practice',
            title: 'Two petals to finish the Cross!',
            cubeBadge: 'HANDS-ON DRILL',
            setup: "R2 F2 U'",
            mask: MASKS.whiteCrossAndCenters,
            allowedMoves: ['U', "U'", 'F2', 'R2'],
            targetMoves: ['U', 'F2', 'R2'],
            body: '<p>Line up the petals with <code>U</code>, then flip Front (<code>F2</code>) and Right (<code>R2</code>) down to finish the entire White Cross!</p>',
            why: 'Congratulations—when all 4 white edges match their side centers on the bottom, Step 1 of solving any Rubik\'s Cube is done!',
          },
        ],
      },
    ],
  },
  {
    id: 'u3',
    number: 3,
    colorClass: 'u3',
    title: 'First Layer Corners',
    subtitle: 'Finish the entire White face and bottom ring using R U R\' U\'.',
    lessons: [
      {
        id: 'u3-1',
        title: 'Parking a White Corner',
        icon: '🅿️',
        xp: 25,
        desc: 'How to read a corner\'s 3 colors and line it up above its home slot.',
        steps: [
          {
            type: 'explain',
            title: 'Every corner has ONE exact home',
            cubeBadge: 'CORNER TARGETING',
            setup: invertAlgorithm("R U R' U'"),
            mask: MASKS.firstLayerAndCenters,
            highlight: (c) => c.x === 1 && c.y === -1 && c.z === 1,
            body: `
              <p>Look at the glowing corner in the <strong>Front-Right-Top</strong> spot. Its 3 colors are <strong>White, Green, and Red</strong>.</p>
              <p>Look right underneath it: the Front center is <strong>Green</strong>, the Right center is <strong>Red</strong>, and the Bottom center is <strong>White</strong>. It is parked directly above its home!</p>
            `,
            why: 'Before inserting any white corner, we ALWAYS rotate U until that corner sits directly between its two matching side centers. That way, when it drops down, all 3 colors match automatically!',
          },
          {
            type: 'practice',
            title: 'Park the White-Green-Red corner!',
            cubeBadge: 'PARKING DRILL',
            setup: `${invertAlgorithm("R U R' U'")} U'`,
            mask: MASKS.firstLayerAndCenters,
            allowedMoves: ['U', "U'", 'R', "R'"],
            targetMoves: ['U'],
            body: '<p>The White-Green-Red corner is currently in the Back-Right. Turn <code>U</code> to park it directly above the Green-Red slot (Front-Right-Top)!</p>',
            why: 'Rotating only the top layer (U) never disturbs your finished White Cross on the bottom.',
          },
        ],
      },
      {
        id: 'u3-2',
        title: 'Drop It In with R U R\' U\'',
        icon: '🎯',
        xp: 35,
        desc: 'Use your 4-move trigger to drop White corners cleanly into place.',
        steps: [
          {
            type: 'explain',
            title: 'Watch the trigger drop the corner home',
            cubeBadge: 'WATCH DEMO',
            setup: invertAlgorithm("R U R' U'"),
            demo: "R U R' U'",
            mask: MASKS.firstLayerAndCenters,
            body: `
              <p>Our White-Green-Red corner is parked at Front-Right-Top. Hit <strong>Watch Demo</strong> to see <code>R U R' U'</code> lift the slot, tuck the corner in, and close the door!</p>
            `,
            why: 'Depending on which way the white sticker is facing (front, right, or up), you simply repeat R U R\' U\' 1, 3, or 5 times until the corner locks in with White facing down!',
          },
          {
            type: 'practice',
            title: 'Insert the White Corner!',
            cubeBadge: 'HANDS-ON DRILL',
            setup: invertAlgorithm("R U R' U'"),
            mask: MASKS.firstLayerAndCenters,
            allowedMoves: ['R', "R'", 'U', "U'"],
            targetMoves: ['R', 'U', "R'", "U'"],
            body: '<p>Run the Right Trigger (<code>R U R\' U\'</code>) to drop the White-Green-Red corner cleanly into the bottom layer!</p>',
            why: 'Boom! Your White Cross stayed 100% intact AND the first layer is now completely solved.',
          },
        ],
      },
    ],
  },
  {
    id: 'u4',
    number: 4,
    colorClass: 'u4',
    title: 'The Middle Layer',
    subtitle: 'Slide the 4 middle-row edges into place without disturbing White.',
    lessons: [
      {
        id: 'u4-1',
        title: 'Move Away to Move In',
        icon: '↔️',
        xp: 25,
        desc: 'The surprisingly simple story behind the middle-layer edge algorithm.',
        steps: [
          {
            type: 'explain',
            title: 'Look for a top edge with NO Yellow',
            cubeBadge: 'MIDDLE LAYER INTUITION',
            setup: invertAlgorithm("U R U' R' U' F' U F"),
            mask: MASKS.firstTwoLayers,
            highlight: (c) => c.x === 0 && c.y === -1 && c.z === 1,
            body: `
              <p>The entire White bottom layer is done! Now look at the glowing <strong>Green-Red</strong> edge on top.</p>
              <p>Its Front color (Green) matches the Green center, and its Top color (Red) belongs to the <strong>Right</strong> slot.</p>
            `,
            why: 'Here\'s the secret story: First we turn the edge AWAY from Red (U). Then we use R U\' R\' to pull the white corner out and pair it with the edge—and finally U\' F\' U F puts BOTH pieces back into the slot together!',
          },
          {
            type: 'quiz',
            title: 'Which top edges belong in the Middle Layer?',
            cubeBadge: 'CONCEPT CHECK',
            setup: invertAlgorithm("U R U' R' U' F' U F"),
            mask: MASKS.firstTwoLayers,
            body: '<p>Since Yellow is the top face, how do you know a top-layer edge belongs in the middle layer?</p>',
            options: [
              'It has NO Yellow sticker on it!',
              'It has a White sticker on it.',
              'It has 3 stickers on it.',
            ],
            correctIndex: 0,
            correctFeedback: 'Spot on! Any edge with Yellow belongs in the Top layer, so only non-Yellow edges go into the Middle layer.',
            wrongFeedback: 'Look at the top center (Yellow). Any edge without Yellow belongs in the middle belt!',
          },
        ],
      },
      {
        id: 'u4-2',
        title: 'Right & Left Edge Inserts',
        icon: '⚡',
        xp: 40,
        desc: 'Practice inserting middle edges to the right and to the left.',
        steps: [
          {
            type: 'explain',
            title: 'Watch the Right Edge Insert in slow-mo',
            cubeBadge: 'WATCH DEMO',
            setup: invertAlgorithm("U R U' R' U' F' U F"),
            demo: "U R U' R' U' F' U F",
            mask: MASKS.firstTwoLayers,
            body: `
              <p>Hit <strong>Watch Demo</strong> and watch the Green-Red edge pair up with the White-Green-Red corner, then slide right into the middle slot!</p>
              <p>Notice it's just two 4-move halves: <code>U R U' R'</code> then <code>U' F' U F</code>.</p>
            `,
            why: 'Breaking 8 moves into two 4-move halves ("away + right trigger, then front re-insert") makes it effortless to remember.',
          },
          {
            type: 'practice',
            title: 'Insert the Green-Red edge to the Right!',
            cubeBadge: 'RIGHT INSERT DRILL',
            setup: invertAlgorithm("U R U' R' U' F' U F"),
            mask: MASKS.firstTwoLayers,
            allowedMoves: ['U', "U'", 'R', "R'", 'F', "F'"],
            targetMoves: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
            body: '<p>Follow the two halves: <code>U R U\' R\'</code> (pair them up) → <code>U\' F\' U F</code> (tuck them in)!</p>',
            why: 'Look at that—the entire first TWO layers (F2L) are now completely solved!',
          },
          {
            type: 'practice',
            title: 'Now try the Left Edge Insert!',
            cubeBadge: 'LEFT INSERT DRILL',
            setup: invertAlgorithm("U' L' U L U F U' F'"),
            mask: MASKS.firstTwoLayers,
            allowedMoves: ['U', "U'", 'L', "L'", 'F', "F'"],
            targetMoves: ["U'", "L'", 'U', 'L', 'U', 'F', "U'", "F'"],
            body: '<p>This Green-Orange edge needs to go <strong>Left</strong>, so we turn it away to the Right first (<code>U\'</code>), then mirror: <code>U\' L\' U L U F U\' F\'</code>!</p>',
            why: 'It\'s the exact mirror image of the Right insert. Once you know one, you know both!',
          },
        ],
      },
    ],
  },
  {
    id: 'u5',
    number: 5,
    colorClass: 'u5',
    title: 'The Yellow Finale',
    subtitle: 'Finish the top layer and solve your entire Rubik\'s Cube!',
    lessons: [
      {
        id: 'u5-1',
        title: 'The Yellow Cross',
        icon: '➕',
        xp: 35,
        desc: 'Flip top edges from Dot → L → Line → Cross with one 6-move trick.',
        steps: [
          {
            type: 'explain',
            title: 'Wrap your favorite trigger inside F ... F\'',
            cubeBadge: 'YELLOW CROSS',
            setup: invertAlgorithm("F R U R' U' F'"),
            demo: "F R U R' U' F'",
            mask: MASKS.yellowCrossFocus,
            body: `
              <p>Look at the top of the cube: there's a horizontal <strong>Yellow Line</strong> across the middle.</p>
              <p>Here's the magic formula: do <code>F</code>, run your old friend <code>R U R' U'</code>, then undo with <code>F'</code>! Hit <strong>Watch Demo</strong>.</p>
            `,
            why: 'Because F opens the front face and F\' closes it right back, the bottom two layers snap completely back together while 2 yellow edges flip face-up! Repeat it to go Dot → L-shape → Line → Yellow Cross.',
          },
          {
            type: 'practice',
            title: 'Turn the Yellow Line into the Yellow Cross!',
            cubeBadge: 'HANDS-ON DRILL',
            setup: invertAlgorithm("F R U R' U' F'"),
            mask: MASKS.yellowCrossFocus,
            allowedMoves: ['F', "F'", 'R', "R'", 'U', "U'"],
            targetMoves: ['F', 'R', 'U', "R'", "U'", "F'"],
            body: '<p>Execute <code>F</code> → <code>R U R\' U\'</code> → <code>F\'</code> to complete the Yellow Cross!</p>',
            why: 'Remember: if you ever see an L-shape, hold it at 9 & 12 o\'clock. If you see a Line, hold it horizontal (left-to-right).',
          },
        ],
      },
      {
        id: 'u5-2',
        title: 'Aligning Top Edges & Corners',
        icon: '🔄',
        xp: 40,
        desc: 'Swap top edges with Sune and cycle corners into their home spots.',
        steps: [
          {
            type: 'explain',
            title: 'Sune: Matching the Yellow Cross sides',
            cubeBadge: 'SUNE ALGORITHM',
            setup: invertAlgorithm("R U R' U R U2 R'"),
            demo: "R U R' U R U2 R'",
            mask: MASKS.all,
            body: `
              <p>Once you have the Yellow Cross, spin <code>U</code> until 2 side colors match their centers (hold them at Back & Right).</p>
              <p>Then run <strong>Sune</strong>: <code>R U R' U R U2 R'</code>. Watch how it tracks the white corner out, swings it around, and brings it back!</p>
            `,
            why: 'Every time you pull the right corner out and bring it back with a different U turn, the top layer edges permute while the bottom two layers stay completely safe.',
          },
          {
            type: 'practice',
            title: 'Execute Sune!',
            cubeBadge: 'HANDS-ON DRILL',
            setup: invertAlgorithm("R U R' U R U2 R'"),
            mask: MASKS.all,
            allowedMoves: ['R', "R'", 'U', "U'", 'U2'],
            targetMoves: ['R', 'U', "R'", 'U', 'R', 'U2', "R'"],
            body: '<p>Run <code>R U R\' U R U2 R\'</code> to align the top layer!</p>',
            why: 'Sune is one of the fastest, most beloved algorithms in all of cubing.',
          },
          {
            type: 'practice',
            title: 'Position the Yellow Corners (Niklas)',
            cubeBadge: 'CORNER CYCLER',
            setup: invertAlgorithm("U R U' L' U R' U' L"),
            mask: MASKS.all,
            allowedMoves: ['U', "U'", 'R', "R'", 'L', "L'"],
            targetMoves: ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'],
            body: '<p>Hold a corner that\'s already in its right spot at Front-Right-Top, then cycle the other 3 corners: <code>U R U\' L\' U R\' U\' L</code>!</p>',
            why: 'Notice the rhythm: U, lift Right, U\', lift Left, U, drop Right, U\', drop Left. Super symmetrical!',
          },
        ],
      },
      {
        id: 'u5-3',
        title: 'The Grand Finale!',
        icon: '🏆',
        xp: 50,
        desc: 'Twist the final Yellow corners and watch the whole cube snap solved.',
        steps: [
          {
            type: 'explain',
            title: 'Don\'t panic when it looks scrambled!',
            cubeBadge: 'THE FINAL SECRET',
            setup: invertAlgorithm("R U R' U' R U R' U'"),
            demo: "R U R' U' R U R' U'",
            mask: MASKS.all,
            body: `
              <p>On the very last step, every corner is in its right spot—some just need to be <strong>twisted</strong>.</p>
              <p>Flip the cube upside-down (Yellow on bottom), put an unsolved corner at Front-Right, and repeat <code>R U R' U'</code> until its Yellow sticker faces down. Then turn <strong>ONLY the bottom layer (D)</strong> to bring the next unsolved corner in!</p>
            `,
            why: 'Why does the rest of the cube look messy in the middle, then magically snap solved at the end? Because every R U R\' U\' cancels out after a multiple of 6 repetitions—and the twists of all corners on a real cube ALWAYS add up to a multiple of 6!',
          },
          {
            type: 'practice',
            title: 'Finish the solve with two triggers!',
            cubeBadge: 'FINAL BOSS',
            setup: invertAlgorithm("R U R' U' R U R' U'"),
            mask: MASKS.all,
            allowedMoves: ['R', "R'", 'U', "U'"],
            targetMoves: ['R', 'U', "R'", "U'", 'R', 'U', "R'", "U'"],
            body: '<p>Run <code>R U R\' U\'</code> twice in a row and watch the entire Rubik\'s Cube snap into a completely solved state!</p>',
            why: 'YOU DID IT! You now understand both WHY and HOW every single stage of solving a Rubik\'s Cube works!',
          },
        ],
      },
    ],
  },
];

export function getAllLessons() {
  return UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
}
