package com.mticket.backend.service;

import com.mticket.backend.model.Booking;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.Image;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import software.amazon.awssdk.core.SdkBytes;
import software.amazon.awssdk.services.ses.model.RawMessage;
import software.amazon.awssdk.services.ses.model.SendRawEmailRequest;

import jakarta.activation.DataHandler;
import jakarta.activation.DataSource;
import jakarta.mail.Message;
import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeBodyPart;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import jakarta.mail.util.ByteArrayDataSource;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.net.URL;
import java.util.Properties;

@Service
public class EmailService {

    private final software.amazon.awssdk.services.ses.SesClient sesClient;

    public EmailService(software.amazon.awssdk.services.ses.SesClient sesClient) {
        this.sesClient = sesClient;
    }

    public void sendBookingConfirmation(String toEmail, Booking booking) {
        try {
            // 1. Generate PDF
            ByteArrayOutputStream pdfStream = new ByteArrayOutputStream();
            generateTicketPdf(booking, pdfStream);
            byte[] pdfBytes = pdfStream.toByteArray();

            // 2. Create MIME Message
            Session session = Session.getDefaultInstance(new Properties());
            MimeMessage mimeMessage = new MimeMessage(session);
            mimeMessage.setSubject("🎟️ Booking Confirmed: " + booking.getMovieTitle(), "UTF-8");
            mimeMessage.setFrom(new InternetAddress("srikanthrithik234@gmail.com")); // Verified Sender
            mimeMessage.setRecipients(Message.RecipientType.TO, InternetAddress.parse(toEmail));

            // Body (HTML)
            MimeMultipart multipart = new MimeMultipart();
            MimeBodyPart htmlPart = new MimeBodyPart();
            String htmlContent = generateBookingHtml(booking);
            htmlPart.setContent(htmlContent, "text/html; charset=UTF-8");
            multipart.addBodyPart(htmlPart);

            // Attachment (PDF)
            MimeBodyPart pdfPart = new MimeBodyPart();
            DataSource dataSource = new ByteArrayDataSource(pdfBytes, "application/pdf");
            pdfPart.setDataHandler(new DataHandler(dataSource));
            pdfPart.setFileName("Ticket_" + booking.getId() + ".pdf");
            multipart.addBodyPart(pdfPart);

            mimeMessage.setContent(multipart);

            // 3. Convert to Raw Message for SES
            ByteArrayOutputStream rawMessageStream = new ByteArrayOutputStream();
            mimeMessage.writeTo(rawMessageStream);

            // 4. Send using SesClient
            SendRawEmailRequest request = SendRawEmailRequest.builder()
                    .rawMessage(
                            RawMessage.builder().data(SdkBytes.fromByteArray(rawMessageStream.toByteArray())).build())
                    .build();

            sesClient.sendRawEmail(request);
            System.out.println("Email with PDF sent successfully to " + toEmail);

        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Email sending failed", e);
        }
    }

    private void generateTicketPdf(Booking booking, ByteArrayOutputStream outputStream) {
        try {
            Document document = new Document();
            PdfWriter.getInstance(document, outputStream);
            document.open();

            // Fonts
            Font titleFont = new Font(Font.HELVETICA, 24, Font.BOLD);
            Font headerFont = new Font(Font.HELVETICA, 14, Font.BOLD);
            Font normalFont = new Font(Font.HELVETICA, 12, Font.NORMAL);

            // Title
            Paragraph title = new Paragraph("Movie Ticket", titleFont);
            title.setAlignment(Paragraph.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            // Layout using a Table (2 Columns: Poster | Details)
            com.lowagie.text.Table table = new com.lowagie.text.Table(2);
            table.setBorderWidth(0);
            table.setPadding(10);
            table.setWidth(100);

            // Movie Poster
            com.lowagie.text.Cell imageCell = new com.lowagie.text.Cell();
            imageCell.setBorderWidth(0);
            try {
                String imageUrl = null;
                if (booking.getMovie() != null) {
                    imageUrl = booking.getMovie().getImage();
                }

                if (imageUrl != null && !imageUrl.isEmpty()) {
                    Image img = Image.getInstance(new URL(imageUrl));
                    img.scaleToFit(200, 300); // Scale properly
                    imageCell.add(img);
                } else {
                    imageCell.add(new Paragraph("No Poster Available", normalFont));
                }
            } catch (Exception e) {
                System.err.println("Failed to load poster image: " + e.getMessage());
                imageCell.add(new Paragraph("Poster Image Error", normalFont));
            }
            table.addCell(imageCell);

            // Ticket Details
            com.lowagie.text.Cell detailsCell = new com.lowagie.text.Cell();
            detailsCell.setBorderWidth(0);

            detailsCell.add(new Paragraph("Movie:", headerFont));
            detailsCell.add(new Paragraph(booking.getMovieTitle(), normalFont));
            detailsCell.add(new Paragraph(" ")); // Spacer

            detailsCell.add(new Paragraph("Theater:", headerFont));
            detailsCell.add(new Paragraph(booking.getTheaterName() + "\n" + booking.getLocation(), normalFont));
            detailsCell.add(new Paragraph(" "));

            detailsCell.add(new Paragraph("Date & Time:", headerFont));
            detailsCell.add(new Paragraph(booking.getShowDate() + " | " + booking.getShowTime(), normalFont));
            detailsCell.add(new Paragraph(" "));

            detailsCell.add(new Paragraph("Seats:", headerFont));
            detailsCell.add(new Paragraph(String.join(", ", booking.getSeatNumbers()), normalFont));
            detailsCell.add(new Paragraph(" "));

            detailsCell.add(new Paragraph("Total Price:", headerFont));
            detailsCell.add(new Paragraph("Rs. " + booking.getTotalPrice(), normalFont));

            table.addCell(detailsCell);

            document.add(table);

            // Footer
            Paragraph footer = new Paragraph(
                    "\n\nThank you for booking with MTicket!\nPlease show this ticket at the entrance.", normalFont);
            footer.setAlignment(Paragraph.ALIGN_CENTER);
            document.add(footer);

            document.close();
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Error generating PDF", e);
        }
    }

    private String generateBookingHtml(Booking booking) {
        String seats = String.join(", ", booking.getSeatNumbers());
        return "<html>" +
                "<body style='font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;'>" +
                "  <div style='max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);'>"
                +
                "    <h2 style='color: #e50914; text-align: center;'>Your Ticket is Ready! 🎟️</h2>" +
                "    <p>Please find your ticket attached as a PDF.</p>" +
                "    <hr style='border: 0; border-top: 1px solid #eee;'/>" +
                "    <h3>" + booking.getMovieTitle() + "</h3>" +
                "    <p><strong>Theater:</strong> " + booking.getTheaterName() + " (" + booking.getLocation() + ")</p>"
                +
                "    <p><strong>Date & Time:</strong> " + booking.getShowDate() + " | " + booking.getShowTime() + "</p>"
                +
                "    <p><strong>Seats:</strong> " + seats + "</p>" +
                "    <p><strong>Total Price:</strong> Rs. " + booking.getTotalPrice() + "</p>" +
                "  </div>" +
                "</body>" +
                "</html>";
    }
}
