const socket = io();


const SpeechRecognition = window.SpeechRecognition ||
window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();


recognition.lang = 'en-US';
recognition.interimResults = false;


document.querySelector('button').addEventListener('click', () => {
    recognition.start();
})

recognition.addEventListener('result', (e) => {
    let last = e.results.length - 1;
    let text = e.results[last][0].transcript;

    console.log('User said:', text);
    console.log('Confidence: ' + e.results[0][0].confidence);
    
    socket.emit('chat message', text);
})

socket.on('bot reply', (reply) => {
    console.log('Bot says:', reply);

    const utterance = new SpeechSynthesisUtterance(reply);
    speechSynthesis.speak(utterance);

    const chatDiv = document.getElementById('chat');
    if (chatDiv) {
        const msg = document.createElement('p');
        msg.innerText = `Bot: ${reply}`;
        chatDiv.appendChild(msg);
    }
})