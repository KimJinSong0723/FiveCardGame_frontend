# 🃏 Real-Time 5-Player Jupae (Trick-Taking) Web Game

A full-stack multiplayer web application for playing the traditional 5-player **Jupae (주패)** trick-taking card game, featuring real-time game synchronization, in-game quick chat/reactions, and peer-to-peer WebRTC voice chat [0.1.1, 0.1.10].

---

## 🛠 Tech Stack

### Frontend
* **Framework:** React 19 (`react-router`, `react-redux`) [0.1.3, 0.1.6, 0.1.8]
* **UI Components & Icons:** Ant Design (`antd`, `@ant-design/icons`) [0.1.5, 0.1.6]
* **Real-Time & Auth:** `socket.io-client`, `jwt-decode` [0.1.5, 0.1.6]
* **Media:** WebRTC (`RTCPeerConnection`) for P2P audio communication [0.1.10]

### Backend
* **Runtime & Server:** Node.js, Express, HTTPS (`server.key`, `server.cert`) [0.1.1]
* **Real-Time Engine:** Socket.IO (Game state, room management, WebRTC signaling) [0.1.1]
* **Authentication:** JSON Web Token (`jsonwebtoken`) [0.1.1]

---

## ✨ Key Features

### 1. Lobby & Room System (`First.js`, `Ready.js`)
* **Room Creation & Joining:** Players can create a new room (`New`) or join an existing room (`Login`) with JWT session persistence (`localStorage`) [0.1.1, 0.1.6].
* **Spectator (Viewer) Support:** If a room already has 5 players, additional users join automatically in spectator mode [0.1.1, 0.1.6].
* **Ready Lobby:** Displays connected players and their readiness states (`Ready` / `Not ready`). Only the room host (`server === ID`) can start the match once all 5 players are ready [0.1.1, 0.1.11].

### 2. Bidding & Trump/Partner Selection (`Buy.js`, `Main.js`)
* **Sequential Bidding:** Players bid scores from `75` to `100` (in increments of 5) or pass (`No`) [0.1.1, 0.1.10].
* **Trump (주패) & Partner (찾는 사람) Setup:**
  * The highest bidder selects the trump suit (Spade, Heart, Club, Diamond) or, on a `100` bid, can declare a number-based trump (`수자주`) [0.1.5].
  * Selects a specific partner card (`찾는 사람`) depending on the bid tier (`75`, `80`, or `100`) [0.1.5].
* **Kitty Exchange & Self-Forfeit (`자폭`):** After receiving the 4 kitty cards (`belowcard`), the bidder can swap cards with their 10-card hand (`교체`) and begin play (`교체끝내기`), or trigger a voluntary forfeit (`자폭`) [0.1.1, 0.1.10].

### 3. Trick-Taking Gameplay & Scoring (`Main.js`, `server.js`)
* **54-Card Deck & Dynamic Sorting:** Automatically sorts player hands before and after trump declaration (`cardsortnew`) based on trump hierarchy (Jokers `0-1`/`0-2`, Ace of Spades `1-1`, Twos `2-x`, and trump suit) [0.1.1, 0.1.10].
* **Rule Enforcement:** Validates suit-following rules on the client and detects ruffing events (`창` / `덧창`) and point cards (`5`, `10`, `K`) on the server [0.1.1, 0.1.10].
* **5-Round Cycle & Misdeal Penalties:** Tracks the 5-game cycle (`Fivecheckfun` indicator) and automatically deducts `-50` points for misdeals or failing to win a bid within 5 rounds [0.1.1, 0.1.10].

### 4. Social & Voice Communication (`Main.js`)
* **Quick Reactions & Chat:** Built-in preset quick messages (e.g., `"편만 믿습니다"`, `"잘해봅시다"`, `"빨리 합시다"`) and custom text chat (`messageemo`) [0.1.10].
* **WebRTC Audio Chat:** Establishes mesh `RTCPeerConnection` channels between the 5 players using `offer`, `answer`, and `candidate` signaling events [0.1.1, 0.1.10].

---

## 📁 Project Structure

```text
├── server.js               # Node.js + Express + Socket.IO HTTPS server
├── server.key              # SSL private key (required for HTTPS)
├── server.cert             # SSL certificate (required for HTTPS)
├── public/
│   └── img/                # Card assets (0-0.png, 0-1.png, 1-1.png ... 13-4.png)
└── src/
    ├── index.js            # React root & Redux Provider setup
    ├── App.js              # Route definitions (/, /ready, /main)
    ├── First.js            # Lobby screen (room list, create/join room)
    ├── Ready.js            # Waiting room (ready toggle, host start trigger)
    ├── Main.js             # Main 5-player game board, hand management & WebRTC
    ├── buy.js              # Trump & partner selection modal component
    ├── socket.js           # Socket.IO client singleton
    ├── redux/
    │   ├── store.js        # Redux store configuration
    │   └── card.js         # Card hand & score state slice
    └── css/                # Component stylesheets (first.css, ready.css, main.css, buy.css)

