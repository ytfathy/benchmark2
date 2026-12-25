// Written here for topics that English-G6 did not cover, or covered only partly, on 24 Dec 2026. Shown after the questions of the program.
// Drama: the ten terms and meanings of the school's "Elements of Drama" poster; the two short plays are original.
// Text structure: the parts of the school's poster that the program did not ask about (the diagrams, matching, order of importance).
// In mc(question, text, options, right, explanation) the right option is written first; mc shuffles them.
const TERMS = {
  'drama': 'a story performed by actors on a stage', 'script': 'the text of the play', 'dialogue': 'the words said by the characters',
  'cast of characters': 'all of the characters, usually portrayed by actors', 'setting': 'the time and place in the play',
  'narrator': 'the person who tells what happens during the play', 'act': 'a chapter in a play that contains more than one scene',
  'scene': 'the action that takes place in a single setting', 'stage directions': 'written instructions telling the actors what to do',
  'character tags': 'labels before lines of dialogue to show which character is speaking',
};
const KITE = `**The Lost Kite**
**Characters:** NARRATOR; LINA, age 11; OMAR, her brother; MR. ADEL, a gardener
**Setting:** A park in Cairo on a windy spring afternoon
**Act 1, Scene 1**
NARRATOR: Lina and Omar have just lost their new kite.
LINA: (pointing up) There it is, at the top of that tree!
OMAR: (sadly) We will never reach it.
MR. ADEL: (enters with a ladder) Do you two need some help?`;
const LAMP = `**Act 2, Scene 1**
**Setting:** A dark kitchen, late at night
SARA: (whispering) Did you hear that noise?
YOUSSEF: It came from the cupboard. (He picks up a lamp.)
SARA: Open it slowly!
(Youssef opens the door. A small cat jumps out.)
YOUSSEF: (laughing) So you are the thief who ate our fish!`;

export default mc => {
  const names = Object.keys(TERMS), pairs = l => ({ t: 'match', q: 'Match each element of drama with its meaning.', p: l.map(n => [n, TERMS[n]]) });
  const others = i => [3, 5, 8].map(k => names[(i + k) % names.length]);
  const drama = [
    pairs(names.slice(1, 6)), pairs(names.slice(6).concat('narrator')),
    ...names.map((n, i) => mc(`Which element of drama means “${TERMS[n]}”?`, '', [n, ...others(i)], 0, `${n}: ${TERMS[n]}.`)),
    mc('In a play, who usually portrays the characters?', '', ['actors', 'readers', 'the audience', 'publishers'], 0, 'The cast of characters is usually portrayed by actors.'),
    mc('How is a drama different from a novel?', '', ['It is written to be performed by actors.', 'It has characters.', 'It has a setting.', 'It tells a story.'], 0, 'Both tell a story with characters and a setting, but a drama is written to be performed on a stage.'),
    mc('Which of these is a stage direction?', '', ['(She closes the window.)', 'NADA:', 'Good morning, everyone!', 'Act 3'], 0, 'Stage directions tell the actors what to do. They are often written in parentheses.'),
    mc('Which of these is a character tag?', '', ['TORTOISE:', '(Runs off stage)', 'How about a race?', 'Scene 1'], 0, 'A character tag is the label before a line of dialogue. It shows who is speaking.'),
    mc('Which of these is a line of dialogue?', '', ['“Wait for me at the gate!”', '(He sits down.)', 'A forest at sunrise', 'Act 1'], 0, 'Dialogue is the words said by the characters.'),
    mc('Which of these describes a setting?', '', ['A small village in winter, long ago', '(Laughing loudly)', 'HARE:', '“I will win this race.”'], 0, 'The setting is the time and place in the play.'),
    mc('Should an actor say the words of a stage direction aloud?', '', ['No, the actor does what the words say.', 'Yes, the actor reads them to the audience.', 'Yes, but only in the last act.', 'No, only the narrator reads them.'], 0, 'Stage directions are instructions for the actors, not words for the characters to say.'),
    mc('What is the setting of this scene?', KITE, ['a park in Cairo on a windy spring afternoon', 'a school in Cairo in winter', 'Mr. Adel’s house at night', 'a kite shop in the morning'], 0, 'The line marked “Setting” gives the place (a park in Cairo) and the time (a windy spring afternoon).'),
    mc('Which words are a stage direction?', KITE, ['(enters with a ladder)', 'Do you two need some help?', 'MR. ADEL:', 'Act 1, Scene 1'], 0, '“(enters with a ladder)” tells the actor what to do.'),
    mc('What does the stage direction “(sadly)” tell the actor who plays Omar?', KITE, ['how to say the line', 'where to stand', 'when the play ends', 'which costume to wear'], 0, '“Sadly” tells the actor what feeling to show while speaking.'),
    mc('Who gives information about what happened before the scene began?', KITE, ['the narrator', 'Lina', 'Omar', 'Mr. Adel'], 0, 'The narrator says that Lina and Omar have just lost their new kite.'),
    mc('In this script, what is “LINA:”?', KITE, ['a character tag', 'a stage direction', 'a setting', 'an act'], 0, 'It is a label that shows which character is speaking.'),
    mc('Which part tells you that Omar is Lina’s brother?', KITE, ['the cast of characters', 'the setting', 'the dialogue', 'the stage directions'], 0, 'The list of characters says “OMAR, her brother.”'),
    mc('Based on the stage direction and dialogue, what will Mr. Adel most likely do next?', KITE, ['climb up to get the kite', 'cut down the tree', 'fly the kite himself', 'ask the children to leave'], 0, 'He enters with a ladder and offers help, so he will probably use the ladder to reach the kite.'),
    mc('What does the stage direction “(whispering)” show about Sara?', LAMP, ['She is nervous and wants to be quiet.', 'She is angry with Youssef.', 'She is bored.', 'She is far away.'], 0, 'She heard a noise in the dark, so she speaks quietly.'),
    mc('How does the setting affect the mood of the scene?', LAMP, ['The darkness makes the noise seem scary.', 'The sunshine makes the scene cheerful.', 'The crowd makes the scene noisy.', 'The snow makes the scene cold.'], 0, 'A dark kitchen late at night makes a strange noise seem frightening.'),
    mc('How does the audience learn what made the noise?', LAMP, ['from an action in the stage directions', 'from the narrator', 'from the cast of characters', 'from a character tag'], 0, 'The stage direction says that a small cat jumps out.'),
    mc('Where does this scene come in the play?', LAMP, ['at the start of the second act', 'at the start of the first act', 'at the end of the first act', 'in the second scene of the first act'], 0, '“Act 2, Scene 1” is the first scene of the second act.'),
    { t: 'short', q: 'What is the difference between dialogue and stage directions?', m: 'Dialogue is the words said by the characters. Stage directions are written instructions that tell the actors what to do, such as how to move or how to speak. Actors say the dialogue, but they do not say the stage directions.' },
    { t: 'short', q: 'What is the difference between an act and a scene?', m: 'An act is like a chapter in a play, and it contains more than one scene. A scene is the action that takes place in a single setting.' },
    { t: 'short', q: 'Why are character tags important in a script?', m: 'Character tags are labels before lines of dialogue. They show which character is speaking, so readers and actors know who says each line.' },
  ];

  const K = ['comparison/contrast', 'cause/effect', 'sequential/logical order', 'problem/solution'], kind = r => [K[r], ...K.filter((_, i) => i !== r)];
  const passage = (c, r, x) => mc('Which text structure does this passage use?', c, kind(r), 0, x);
  const structure = [
    { t: 'match', q: 'Match each text structure with its purpose.', p: [[K[0], 'to describe how things are alike and different'], [K[1], 'to explain what happened and why it happened'], [K[2], 'to explain events in time order or order of importance'], [K[3], 'to show a problem and how it is solved']] },
    { t: 'match', q: 'Match each text structure with its transition words.', p: [[K[0], 'but, both, however, and'], [K[1], 'because, so, in order to, as a result'], [K[2], 'first, next, then, finally'], [K[3], 'in light of, propose, suggest']] },
    mc('Two overlapping circles show what is different on the sides and what is alike in the middle. Which text structure does this diagram fit?', '', kind(0), 0, 'The diagram shows how two things are alike and different.'),
    mc('Three boxes are labelled “First,” “Next” and “Last.” Which text structure does this diagram fit?', '', kind(2), 0, 'The boxes show events or steps in order.'),
    mc('Which text structure would best fit an article about how a town ended its water shortage?', '', kind(3), 0, 'The article shows a problem (the water shortage) and how it was solved.'),
    mc('Which text structure would best fit an article about why volcanoes erupt?', '', kind(1), 0, 'The article explains what happens and why it happens.'),
    mc('Which text structure would best fit an article about the ways frogs and toads are alike and different?', '', kind(0), 0, 'The article compares and contrasts two animals.'),
    passage('A good museum visit needs planning. Most importantly, buy your tickets early. After that, choose the rooms you want to see. Finally, leave time to rest.', 2, 'The words “most importantly,” “after that” and “finally” show order of importance and time.'),
    passage('Birds kept flying into the glass walls of the library. In light of this, a student suggested putting stickers on the glass. Now the birds can see the walls and fly around them.', 3, 'The passage gives a problem (birds hit the glass) and a solution (stickers).'),
    passage('Many bees disappeared from the valley. As a result, the fruit trees produced fewer apples, so the farmers earned less money.', 1, 'The words “as a result” and “so” link each cause to its effect.'),
    passage('A laptop and a tablet both connect to the internet. A laptop has a built-in keyboard, but a tablet is lighter to carry.', 0, 'The words “both” and “but” show how the two devices are alike and different.'),
    mc('Which transition best completes the sentence?', 'The road was covered in sand. ___, the bus arrived two hours late.', ['As a result', 'However', 'First', 'Both'], 0, 'The late bus is the effect of the sand on the road.'),
  ];
  return { drama, structure };
};
