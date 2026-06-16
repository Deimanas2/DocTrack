import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '465'),
    secure: true, // для порта 465
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    tls: {
        rejectUnauthorized: false, // для некоторых сетей
    },
});

export const sendAppointmentReminder = async (
    toEmail: string,
    patientName: string,
    doctorName: string,
    specialty: string,
    clinicName: string,
    clinicAddress: string,
    date: string,
    time: string
): Promise<boolean> => {
    try {
        const formattedDate = new Date(date).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h2 style="color: #2c3e50;">🏥 DocTrack</h2>
                <h3>Напоминание о приёме</h3>
                <p>Уважаемый(ая) <strong>${patientName}</strong>!</p>
                <p>Напоминаем, что у вас запланирован приём к врачу:</p>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                    <tr><td style="padding: 8px 0;"><strong>👨‍⚕️ Врач:</strong></td><td>${doctorName} — ${specialty}</td></tr>
                    <tr><td style="padding: 8px 0;"><strong>🏥 Учреждение:</strong></td><td>${clinicName}</td></tr>
                    <tr><td style="padding: 8px 0;"><strong>📍 Адрес:</strong></td><td>${clinicAddress}</td></tr>
                    <tr><td style="padding: 8px 0;"><strong>📅 Дата:</strong></td><td>${formattedDate}</td></tr>
                    <tr><td style="padding: 8px 0;"><strong>⏰ Время:</strong></td><td>${time}</td></tr>
                </table>
                <p style="color: #e74c3c; font-size: 14px;">
                    ⚠️ Если вы не можете прийти, пожалуйста, отмените запись в личном кабинете не позднее чем за 2 часа до приёма.
                </p>
                <hr>
                <p style="font-size: 12px; color: #888;">Это автоматическое сообщение, пожалуйста, не отвечайте на него.</p>
            </div>
        `;

        await transporter.sendMail({
            from: `"DocTrack" <${process.env.EMAIL_USER}>`,
            to: toEmail,
            subject: `🔔 Напоминание: приём к врачу ${formattedDate} в ${time}`,
            html,
        });

        console.log(`✅ Email sent to ${toEmail}`);
        return true;
    } catch (error) {
        console.error('Email send error:', error);
        return false;
    }
};