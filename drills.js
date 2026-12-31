// A square asks for a tap. A pair asks for a chess move. A reply plays Black's turn.
const course=[
 ['Your first game',[
  ['Meet the teams','start',[
   ['e1','Beep boop! I’m Rook Bot. You play White. Find your king. Tap the white piece with a cross on top.','Look on the bottom row, just right of the queen.'],
   ['e8','That’s your king! Now tap Zayn’s dark king.','Look straight up from your king.'],
   ['e2e4','White goes first. Tap the white pawn in front of your king, then tap the gold square two steps ahead.','Tap the pawn above your king first.',{glow:'e4',reply:'c7c5'}],
   ['c5','Zayn took his turn. Tap the dark pawn that just moved.','Look for the dark pawn away from its teammates.']
  ],'One move each, then it’s your turn again. Trap Zayn’s king under attack with no escape and you win. That’s checkmate!'],
  ['Build your side','start',[
   ['h1','A light square goes on your right. Tap the rook in the bottom right corner.','Look for a little castle.'],
   ['g1','Rooks start in the corners. Go one square left and tap the knight.','The knight looks like a horse.'],
   ['f1','Next to the knight is a bishop. Find the one beside your king.','Look between the horse and the king.'],
   ['d1','The queen starts on her own color. Tap the white queen on a light square.','Look beside the king for a crown.'],
   ['a2 b2 c2 d2 e2 f2 g2 h2','Eight pawns stand in front. Tap any white pawn.','Find the matching little heads on the second row.']
  ],'From both corners, it’s rook, knight, bishop. Queen on her color. King in the last spot. Pawns in front.'],
  ['Every square has a name','Ka1 kh8 Re4',[
   ['d4','Every square has an address. Find D along the bottom. Go up to row four. Tap D4.','Follow the D column to the number 4.'],
   ['e4e5','The rook is on E4. Tap it, then move it one square up to E5.','Same letter. One row higher.'],
   ['b7','Your turn, no arrows! Tap B7.','Second column from the left. Second row from the top.']
  ],'Letter first, number second. Now I can tell you where to move without yelling “over there!”']
 ]],
 ['Rook, bishop & queen',[
  ['Rooks go straight','Ka1 kh8 Rd4',[
   ['d4d7','A rook slides straight up, down, left or right. Move the rook up three squares.','Start on D4 and stay in the D column.'],
   ['d7b7','New turn for practice. Slide the rook two squares left.','Stay on row seven.']
  ],'A rook can go far, but it can’t turn a corner in one move. Failed its driving test.'],
  ['Stop or capture','Ka1 kh8 Rd4 Pd6 ng4',[
   ['d6','A rook can’t jump. Tap the teammate blocking its way up.','Look two squares above the rook.'],
   ['d4g4','To capture, land on an enemy and remove it. Slide your rook onto Zayn’s knight.','Look right along the rook’s row.']
  ],'Horse gone! A rook stops when it captures. It can’t land on a friend.'],
  ['Bishops go corner to corner','Ka1 ka8 Bd4 rg7',[
   ['e5','A diagonal goes corner to corner. Tap the square one step up and right from your bishop.','From D4 go one up and one right.'],
   ['d4g7','Bishops slide diagonally. Follow those dark squares and capture the rook.','Go up and right all the way to G7.']
  ],'A bishop always stays on its starting color. Your other bishop starts on the opposite color.'],
  ['The queen does both','Ka1 ka8 Qd4 ng7',[
   ['d4d7','The queen borrows the rook’s straight slide. Move her up to D7.','Stay in the D column.'],
   ['d4g7','Rewind! She can also slide like a bishop. Capture the knight diagonally.','Start at D4. Follow the corners up and right.',{reset:true}]
  ],'Straight or diagonal, one direction per turn. Even the queen can’t jump a traffic jam.']
 ]],
 ['Knight, pawn & king',[
  ['Knights jump','Ka1 kh8 Nd4 Pc4 Pd5 Pe4 Pd3 pf5',[
   ['d4f5','Knights jump in an L. Go two squares right, then one up. Tap your knight and its landing square.','Jump over the crowd to capture the dark pawn.'],
   ['d4b5','Rewind. Jump two left and one up this time.','Jump to B5. Only the landing square matters.',{reset:true}]
  ],'Only a knight can jump over a crowd like that. It captures where it lands.'],
  ['Pawns march forward','Ka1 kh8 Pe2 pa7',[
   ['e2e4','White pawns walk up this board. On its first move a pawn can go two if both squares are empty. Move yours two steps.','From E2, go up to E4.',{reply:'a7a6'}],
   ['e4e5','Black went down one. Your pawn has moved before. Move it one step forward.','Straight up one. Pawns never back up.']
  ],'One step at a time from now on. No reverse gear on this tiny dude.'],
  ['Pawns bite sideways','Ka1 kh8 Pe4 pe5 nf5',[
   ['e5','A pawn can’t take straight ahead. Tap the piece blocking your pawn.','Look right above your pawn.'],
   ['e4f5','Pawns capture one step diagonally forward. Take the piece you can eat.','Look up and right for a knight.']
  ],'Straight to walk. Diagonal to chomp.'],
  ['The king takes one step','Kd4 kf6 pe4',[
   ['e5','Kings move one square in any direction. They can’t stand next to each other. Tap the square between the kings.','Look one step up and right from your king.'],
   ['d4e4','E5 is unsafe. A king can only capture if he lands somewhere safe. Take the unguarded pawn.','Zayn’s king can’t reach E4 in one step.']
  ],'Your king is safe. Before he steps anywhere, check what the other side attacks.']
 ]],
 ['Spot trouble',[
  ['What changed?','Ka1 Qd3 rd8 kc8',[
   ['d3','Zayn’s rook just landed on D8. Trace a straight line down. Tap the white piece in danger.','Follow the D column down from the rook.'],
   ['c8','Who guards that rook? Tap the piece that could take your queen back.','Who is standing beside the rook?'],
   ['d3e3','Keep your queen. Dodge one square to the right.','Move from D3 to E3.']
  ],'Before you move, ask what Zayn just attacked. You saved a queen worth nine pawns!'],
  ['Bring a bodyguard','Ka1 Rd1 Pd4 rd8 kh8',[
   ['d1','A defender can take back. Tap the white piece guarding your pawn.','Look below the pawn on the same column.',{reply:'d8d4',black:true}],
   ['d1d4','Zayn took your pawn. Take his rook back!','Your rook can slide straight up.']
  ],'One pawn for a whole rook. Zayn needs a refund.'],
  ['Is it a good trade?','Pa2 Nb2 Bc2 Rd2 Qe2',[
   ['a2','These are rough trade values, not Aura. Tap the pawn. It’s worth one point.','Look for the smallest piece.'],
   ['b2 c2','A knight and a bishop are worth about three each. Tap either one.','Find the horse or the pointy hat.'],
   ['d2','A rook is worth about five. Tap it.','Find the castle.'],
   ['e2','A queen is worth nine. If Zayn offers a rook for your queen, who gives up the more valuable piece? Tap that piece.','Nine is more than five. Find the queen.']
  ],'Usually keep your queen. A king is priceless. Checkmate wins even when you have fewer pieces.']
 ]],
 ['Trap the king',[
  ['Check means danger','Ke1 Re2 kh8 re8',[
   ['e8','An attack on the king is called check. Tap the enemy that would give check if your rook stepped sideways.','Look up the E column.'],
   ['e2e8','You can’t leave your king in check. Slide your rook up to take the threat.','Capture the rook on E8.']
  ],'You kept the king safe. The royal underpants are dry.'],
  ['Three escapes','Ke1 Bc1 Ra2 re3 kh8',[
   ['e1d1','Check! You must fix it now. First, escape by moving your king one step left.','Step away from the rook’s column.'],
   ['c1e3','Rewind. This time capture the attacker with your bishop.','Follow the diagonal from C1 to E3.',{reset:true}],
   ['a2e2','Rewind again. Block the attack with your rook.','Slide between your king and the dark rook.',{reset:true}]
  ],'Move, capture or block. You only need one escape. A knight jumps, so you can’t block its check.'],
  ['Checkmate!','Kf6 Qh6 kg8',[
   ['f6','Tap the white piece that guards G7, right below Zayn’s king, and wears a cross.','Your king is one diagonal step from G7.'],
   ['h6g7','Move the queen directly below Zayn’s king. Give check while your king protects her.','Slide one diagonal step up and left.']
  ],'Checkmate! He can’t run, block or take your queen. You win without actually taking his king.'],
  ['Stalemate is a draw','Kf7 Qg6 kh8',[
   ['h8','Zayn has only one piece left. Tap it. Is it in check?','Find the dark king in the corner.'],
   ['g8','No check! But he’s trapped. Tap the square just left of his king that your queen guards.','Follow the G column up to the top.'],
   ['h7','Now tap the square just below his king. Your queen guards it diagonally.','One step down from H8.'],
   ['g7','One last escape square. Tap the square diagonally down and left from his king.','It’s right above your queen.']
  ],'No safe move and no check. That’s stalemate, a draw. To win, his king must be in check too!']
 ]],
 ['Special moves',[
  ['A pawn gets promoted','Ka1 Pc7 kh6',[
   ['c7c8','Reach the last row to promote. Move your pawn up one, then choose a queen, rook, bishop or knight.','Move from C7 to C8.',{promote:true}]
  ],'Your pawn got a new job! You can even get a second queen. Zayn just requested a bathroom break.'],
  ['Castle to safety','Ke1 Rh1 ka8',[
   ['h1','Castling moves the king and a rook together. Tap the rook. Neither piece has moved, and the path is clear.','Find the castle in the corner.'],
   ['f1','The king can’t start in check, cross danger or land in danger. Tap the square he crosses, one step right.','It’s between E1 and G1.'],
   ['e1g1','All clear. Castle by moving your king two squares toward the rook.','Tap E1 and then G1. The rook will hop over.']
  ],'King tucked away, rook beside him. You can also castle toward the other rook when the same safety rules hold.'],
  ['Catch a passing pawn','Ka1 Pe5 pd7 kh8',[
   ['d7','Zayn’s pawn is about to jump two steps. Tap it and watch.','Find the dark pawn on row seven.',{black:true,reply:'d7d5'}],
   ['e5d6','It zipped past a square your pawn attacks. Capture as if it stopped on D6. Move your pawn there right now.','Go one up and left onto the empty square.']
  ],'That’s en passant. Only right after a two-step pawn move beside you. Wait a turn and the chance is gone!']
 ]],
 ['Tricks & your first match',[
  ['One knight, two targets','Kc1 Ne3 kg7 qd6',[
   ['e3f5','A fork attacks two pieces at once. Jump your knight to F5.','From E3 jump up two, right one.'],
   ['g7','Your knight attacks the king and queen. Tap the one Zayn must save.','Check means the king must be saved.',{reply:'g7h7'}],
   ['f5d6','His king ran away. Now take the queen!','Jump two left and one up.']
  ],'Two targets. One very smug horse. Before a fork, check whether anyone can take your knight.'],
  ['Pin a piece','Ka1 Rb3 nf6 kf8',[
   ['b3f3','Line up your rook with the enemy knight and king. Slide to F3.','Move right until you’re under the knight.'],
   ['f6','Tap the piece that can’t jump away without exposing its king.','Find the piece between your rook and the king.']
  ],'That knight is pinned to its king. Awkward time for an itchy butt.'],
  ['Your first few turns','start',[
   ['e2e4','Let’s play a real opening. Control the middle by moving your king’s pawn two squares.','Move E2 to E4.',{reply:'e7e5'}],
   ['g1f3','Zayn copied you. Bring out your right knight to attack his middle pawn.','Jump from G1 to F3.',{reply:'b8c6'}],
   ['f1c4','He defended it. Bring your bishop to C4 to help in the middle.','Slide diagonally up and left from F1.',{reply:'g8f6'}],
   ['e1g1','The path is clear. Castle on the right to protect your king.','Move the king from E1 to G1.']
  ],'You’re ready for a game! Every turn ask: What did Zayn just attack? What can I take? Can he take me back?']
 ]]
]
