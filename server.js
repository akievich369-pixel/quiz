const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const quiz = [
    { q: "РЕГИСТРАЦИЯ: Введите название вашей команды", a: "READY", r: 0 },
    // Раунд 1
    { q: "Р1. Венера — самая горячая планета?", a: "Да (Венера)", r: 1, opt: ["Да", "Нет"] },
    { q: "Р1. Год полета Гагарина?", a: "1961", r: 1, opt: ["1957", "1961", "1965", "1969"] },
    { q: "Р1. Цвет Солнца в космосе?", a: "Белый", r: 1, opt: ["Желтый", "Белый", "Красный"] },
    { q: "Р1. Самая высокая гора?", a: "Олимп", r: 1, opt: ["Эверест", "Олимп", "Мауна-Кеа"] },
    { q: "Р1. Планета на боку?", a: "Уран", r: 1, opt: ["Нептун", "Сатурн", "Уран"] },
    // Раунд 2
    { q: "Р2. Кто первым вышел в открытый космос?", a: "Алексей Леонов", r: 2 },
    { q: "Р2. Самая маленькая планета?", a: "Меркурий", r: 2 },
    { q: "Р2. Название нашей Галактики?", a: "Млечный Путь", r: 2 },
    { q: "Р2. Первая женщина-космонавт?", a: "Валентина Терешкова", r: 2 },
    { q: "Р2. Сколько планет-гигантов?", a: "4", r: 2 },
    // Раунд 3
    { q: "КЕЙС 1: Аномалия", a: "Протокол Alpha", r: 3, spec: true, img: "https://via.placeholder.com/600x300/1e1e3c/00f2ff?text=CASE+1", link: "https://google.com" },
    { q: "КЕЙС 2: Энергосеть", a: "Протокол Beta", r: 3, spec: true, img: "https://via.placeholder.com/600x300/1e1e3c/00f2ff?text=CASE+2", link: "https://google.com" },
    { q: "КЕЙС 3: Сигнал", a: "Протокол Gamma", r: 3, spec: true, img: "https://via.placeholder.com/600x300/1e1e3c/00f2ff?text=CASE+3", link: "https://google.com" },
    { q: "КЕЙС 4: Метеориты", a: "Протокол Delta", r: 3, spec: true, img: "https://via.placeholder.com/600x300/1e1e3c/00f2ff?text=CASE+4", link: "https://google.com" },
    { q: "КЕЙС 5: Посадка", a: "Протокол Epsilon", r: 3, spec: true, img: "https://via.placeholder.com/600x300/1e1e3c/00f2ff?text=CASE+5", link: "https://google.com" }
];

let gameState = { currentQ: 0, reveal: false };
let teamNames = {}; 
let archive = {}; 

app.use(express.static(__dirname));

io.on('connection', (socket) => {
    socket.emit('init', { gameState, teamNames, archive, quiz });

    socket.on('registerTeam', (data) => {
        teamNames[`team_${data.tID}`] = data.name;
        io.emit('updateUI', { gameState, teamNames, archive });
    });

    socket.on('submitAnswer', (data) => {
        const qKey = `q${gameState.currentQ}`;
        if (!archive[qKey]) archive[qKey] = {};
        archive[qKey][`team_${data.tID}`] = data.answer;
        io.emit('updateUI', { gameState, teamNames, archive });
    });

    socket.on('adminNav', (dir) => {
        let n = gameState.currentQ + dir;
        if (n >= 0 && n < quiz.length) {
            gameState.currentQ = n;
            gameState.reveal = false;
            io.emit('updateUI', { gameState, teamNames, archive });
        }
    });

    socket.on('adminToggleReveal', () => {
        gameState.reveal = !gameState.reveal;
        io.emit('updateUI', { gameState, teamNames, archive });
    });

    socket.on('adminReset', () => {
        gameState = { currentQ: 0, reveal: false };
        teamNames = {}; archive = {};
        io.emit('reboot');
    });
});

server.listen(3000, () => { console.log('🚀 SERVER ONLINE ON PORT 3000'); });