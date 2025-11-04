import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  constructor(
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {}

  async sendTaskInvitation(
    recipientEmail: string,
    recipientName: string,
    senderName: string,
    taskTitle: string,
    invitationToken: string,
  ) {
    const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
    const acceptUrl = `${frontendUrl}/accept-invitation/${invitationToken}`;

    try {
      await this.mailerService.sendMail({
        to: recipientEmail,
        subject: `${senderName} invited you to collaborate on TaskFlow`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
                .task-info { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>✨ TaskFlow Invitation</h1>
                </div>
                <div class="content">
                  <h2>Hello${recipientName ? ` ${recipientName}` : ''}!</h2>
                  <p><strong>${senderName}</strong> has invited you to collaborate on a task.</p>
                  
                  <div class="task-info">
                    <h3>📋 ${taskTitle}</h3>
                    <p>Join the team and start collaborating in real-time!</p>
                  </div>

                  <p>Click the button below to accept this invitation and join the task:</p>
                  
                  <div style="text-align: center;">
                    <a href="${acceptUrl}" class="button">Accept Invitation</a>
                  </div>

                  <p style="color: #666; font-size: 14px; margin-top: 20px;">
                    If you don't have an account yet, you'll be able to create one when you click the link above.
                  </p>

                  <p style="color: #999; font-size: 12px; margin-top: 30px;">
                    Or copy and paste this link in your browser:<br>
                    <a href="${acceptUrl}" style="color: #667eea;">${acceptUrl}</a>
                  </p>
                </div>
                <div class="footer">
                  <p>© 2025 TaskFlow - Task Management Platform</p>
                  <p>This invitation was sent by ${senderName}</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });

      return { success: true, message: 'Invitation email sent successfully' };
    } catch (error) {
      console.error('Failed to send email:', error);
      throw new Error('Failed to send invitation email');
    }
  }

  async sendWelcomeEmail(email: string, name: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Welcome to TaskFlow!',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>🎉 Welcome to TaskFlow!</h1>
                </div>
                <div class="content">
                  <h2>Hi ${name}!</h2>
                  <p>Your account has been successfully created. You're now ready to manage tasks, collaborate with your team, and boost productivity!</p>
                  
                  <p><strong>What you can do:</strong></p>
                  <ul>
                    <li>✅ Create and manage tasks</li>
                    <li>👥 Invite team members</li>
                    <li>🔔 Get real-time notifications</li>
                    <li>📊 Track your progress</li>
                  </ul>

                  <div style="text-align: center;">
                    <a href="${this.configService.get('FRONTEND_URL') || 'http://localhost:3000'}/login" class="button">Go to Dashboard</a>
                  </div>
                </div>
              </div>
            </body>
          </html>
        `,
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }
  }
}

