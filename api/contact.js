import nodemailer from 'nodemailer';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Méthode non autorisée' });
    }

    const { name, email, subject, message, botcheck } = req.body || {};

    if (botcheck) {
        return res.status(200).json({ success: true });
    }

    if (!name || !email || !subject || !message) {
        return res.status(400).json({ error: 'Tous les champs sont requis.' });
    }

    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        const safeName = String(name).replace(/[\r\n"]/g, '').trim();

        await transporter.sendMail({
            from: `"${safeName}" <${process.env.SMTP_USER}>`,
            to: 'antoinelasfarguesmarshal@outlook.com',
            replyTo: email,
            subject: subject,
            text: `Nom : ${name}\nE-mail : ${email}\n\n${message}`
        });

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error('Erreur SMTP:', error);
        return res.status(500).json({ error: "Impossible d'envoyer le message." });
    }
}
