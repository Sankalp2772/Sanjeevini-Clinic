"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const client_1 = require("@prisma/client");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: { origin: '*' }
});
const prisma = new client_1.PrismaClient();
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});
// REST API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});
// Get clinic settings
app.get('/api/settings', async (req, res) => {
    let settings = await prisma.clinicSettings.findFirst();
    if (!settings) {
        settings = await prisma.clinicSettings.create({
            data: {}
        });
    }
    res.json(settings);
});
// Create appointment
app.post('/api/appointments', async (req, res) => {
    try {
        const { fullName, mobileNumber, age, gender, date, session } = req.body;
        let patient = await prisma.patient.findUnique({ where: { mobileNumber } });
        if (!patient) {
            patient = await prisma.patient.create({
                data: { fullName, mobileNumber, age: Number(age), gender }
            });
        }
        const appointment = await prisma.appointment.create({
            data: {
                patientId: patient.id,
                date: new Date(date),
                session,
                status: 'PENDING_APPROVAL'
            }
        });
        res.json(appointment);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create appointment' });
    }
});
// Get appointments (receptionist)
app.get('/api/appointments', async (req, res) => {
    const appointments = await prisma.appointment.findMany({
        include: { patient: true, token: true },
        orderBy: { createdAt: 'desc' }
    });
    res.json(appointments);
});
// Approve appointment & create token
app.post('/api/appointments/:id/approve', async (req, res) => {
    const { id } = req.params;
    try {
        const appointment = await prisma.appointment.findUnique({ where: { id: Number(id) } });
        if (!appointment)
            return res.status(404).json({ error: 'Not found' });
        // Generate Token
        // Find highest token for the session and date
        const lastToken = await prisma.token.findFirst({
            where: { date: appointment.date, session: appointment.session },
            orderBy: { tokenNumber: 'desc' }
        });
        const nextTokenNumber = lastToken ? lastToken.tokenNumber + 1 : 1;
        const token = await prisma.token.create({
            data: {
                appointmentId: appointment.id,
                tokenNumber: nextTokenNumber,
                date: appointment.date,
                session: appointment.session,
                status: 'PENDING'
            }
        });
        await prisma.appointment.update({
            where: { id: Number(id) },
            data: { status: 'APPROVED' }
        });
        io.emit('queueUpdate', { message: 'Token generated', token });
        res.json(token);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to approve' });
    }
});
// Get Tokens / Live Queue
app.get('/api/queue', async (req, res) => {
    // get today's date start
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tokens = await prisma.token.findMany({
        where: { date: { gte: today } },
        include: { appointment: { include: { patient: true } } },
        orderBy: { tokenNumber: 'asc' }
    });
    res.json(tokens);
});
// Update Token Status (Called, Completed, No Show)
app.patch('/api/tokens/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const updateData = { status };
    if (status === 'CALLED')
        updateData.calledAt = new Date();
    if (status === 'COMPLETED')
        updateData.completedAt = new Date();
    try {
        const token = await prisma.token.update({
            where: { id: Number(id) },
            data: updateData
        });
        io.emit('queueUpdate', { message: 'Token status updated', token });
        res.json(token);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update token' });
    }
});
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map