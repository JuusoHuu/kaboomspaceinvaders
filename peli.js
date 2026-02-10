kaboom({
    scale: 2,
})

//muuttujat
const MOVE_SPEED = 200
const TIME_LEFT = 20
ENEMY_SPEED = 100
let CURRENT_SPEED = ENEMY_SPEED
const LEVEL_DOWN = 100
const BULLET_SPEED = 200

//spritet
loadSprite("bean", "/sprites/enemy.png")
loadSprite("wall", "/sprites/wall.png")
loadSprite("grass", "/sprites/ground.png")
loadSprite("player", "/sprites/player.png")

//scene häviölle
scene("lose", () =>{
    add([
        text("Game Over"),
        pos(center()),
        anchor("center"),
    ])
    add([
        text('pisteet: '),
        pos(width() / 2, height() / 2 + 80),
        scale(0.5),
        anchor("center")
    ])
    add([
        text(score.text),
        pos(width() / 2, height() / 2 + 160),
        scale(1),
        anchor("center"),
    ])
})

//scene voitolle
scene("win", () =>{
    add([
        text("You Win"),
        anchor("center"),
        pos(width() / 2, height() / 2),
    ]),
    add([
        text("time still left: "),
        pos(width() / 2, height() / 2 + 80),
        scale(0.5),
        anchor("center")
    ]),
    add([
        text(timer.time.toFixed(1)),
        pos(width() / 2, height() / 2 + 120),
        scale(0.5),
        anchor("center")
    ])
    add([
        text("seconds"),
        pos(width() / 2, height() / 2 + 160),
        scale(0.5),
        anchor("center")
    ])
})

//taso
const level = addLevel([
    '!^^^^^^^^^^     &',
    '!^^^^^^^^^^     &',
    '!^^^^^^^^^^     &',
    '!               &',
    '!               &',
    '!               &',
    '!               &',
    '!               &',
    '!               &',
    '!               &',
    '!               &',
    '!       @       &',
    '!xxxxxxxxxxxxxx &',
], {
    tileWidth: 30,
    tileHeight: 22,

    tiles: {
        '^': () => [
            sprite("bean"),
            scale(0.4),
            area(),
            {isEnemy : true},
            body({isStatic : true}),
            "enemy",
        ],

        '!': () => [
            sprite("wall"),
            body({isStatic : true}),
            area(),
            "left-wall",
        ],

        '&': () => [
            sprite("wall"),
            body({isStatic : true}),
            area(),
            "right-wall",
        ],

        'x': () => [
            sprite("grass"),
            "ground",
        ],
        '@': () =>[
            sprite("player"),
            anchor("center"),
            body(),
            area(),
            "player",
        ]
    },
})

//pelaaja ja pelaajan liikkuminen
const player = level.get("player")[0]

onKeyDown("left", () =>{
    player.move(-MOVE_SPEED, 0)
})

onKeyDown("right", () =>{
    player.move(MOVE_SPEED, 0)
})

onKeyPress("space", () =>{
    spawnBullet(player.pos.add(0, -25))
})

onUpdate("bullet", (n) =>{
    n.move(0, -BULLET_SPEED)
    if (n.pos.y < 0){
        destroy(n)
    }
})

//pisteet
const score = add([
    text('0'),
    pos(50, 50),
    z(100), 
    {
        value: 0
    }
])

//aika
const timer = add([
    text('0'),
    pos(100,50),
    scale(0.8),
    z(100),
    {
        time: TIME_LEFT
    }
])

timer.onUpdate(() => {
    timer.time -=dt()
    timer.text = timer.time.toFixed(2)
    if(timer.time <= 0){
        go('lose', score.value)
    }
})

//vastustajan liikkeet
onUpdate("enemy", (s) =>{
    s.move(CURRENT_SPEED, 0)
})

onCollide('enemy', 'right-wall', () => {
    CURRENT_SPEED = -ENEMY_SPEED
    let allTiles = get("*")[0].children
    allTiles.forEach((tile) => {
        if(tile?.isEnemy !==undefined){
            tile.move(0, LEVEL_DOWN)
        }
    })
})

onCollide('enemy', 'left-wall', () => {
    CURRENT_SPEED = ENEMY_SPEED
    let allTiles = get("*")[0].children
    allTiles.forEach((tile) => {
        if(tile?.isEnemy !==undefined){
            tile.move(0, LEVEL_DOWN)
        }
    })
})

//pelaaja tuhoutuu kun osuu vastustajaan
onCollide('player', 'enemy',() =>{
    destroy(player),
    go("lose", score.value)
})

//luodin teko
function spawnBullet(b){
    add([
        pos(b),
        area(),
        rect(3,9),
        anchor("center"),
        color(0.5, 0.5, 255),
        'bullet'
    ])
}

//vastustajien tuho jos luoti osuu
onCollide('bullet', 'enemy', (n, s) =>{
    destroy(n)
    destroy(s)
    addKaboom(s.pos )
    score.value++
    score.text = score.value
    if(score.value == 30){
        go("win")
    }
})