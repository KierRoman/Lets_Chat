const { SessionsClient } = require('@google-cloud/dialogflow')
const express = require('express');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const dialogflow = require('@google-cloud/dialogflow');
const projectId = process.env.DIALOGFLOW_PROJECT_ID;


const sessionClient = new dialogflow.SessionsClient();

const app = express();
const server = http.createServer(app);
const io = socketIo(server);


app.use(express.static(path.join(__dirname, '/views')));
app.use(express.static(path.join(__dirname, '/public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

io.on('connection', (socket) => {
    console.log('User connected');

    socket.on('chat message', async (text) => {
        try {
            const sessionId = socket.id;
            const sessionPath = sessionClient.projectAgentSessionPath(projectId, sessionId);

            const request = {
                session: sessionPath,
                queryInput: {
                    text: {
                        text,
                        languageCode: 'en-US',
                    },
                },
            };
            
            const responses = await sessionClient.detectIntent(request);
            const result = responses[0].queryResult;
            const reply = result.fulfillmentText ||'[No reply from Dialogflow]';

            socket.emit('bot reply', reply);
        } catch (error) {
            console.log('Dialogflow error:', error);
            socket.emit('bot reply', '[Error communicating with Dialogflow]');
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost${PORT}`);
})