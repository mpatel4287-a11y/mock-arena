from reportlab.lib.pagesizes import A4, landscape 
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
import qrcode
import os

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
CERT_DIR = os.path.join(BASE_DIR, "certificates")

if not os.path.exists(CERT_DIR):
    os.makedirs(CERT_DIR)


def generate_certificate_pdf(user_name, course_name, certificate_uid, verification_url):
    file_path = os.path.join(CERT_DIR, f"{certificate_uid}.pdf")

    c = canvas.Canvas(file_path, pagesize=landscape(A4))
    width, height = landscape(A4)

    # Title
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width / 2, height - 100, "SkillArena Certificate")

    # Body
    c.setFont("Helvetica", 18)
    c.drawCentredString(width / 2, height - 180, f"This certifies that")

    c.setFont("Helvetica-Bold", 22)
    c.drawCentredString(width / 2, height - 220, user_name)

    c.setFont("Helvetica", 18)
    c.drawCentredString(width / 2, height - 260, f"has successfully completed")

    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(width / 2, height - 300, course_name)

    c.setFont("Helvetica", 12)
    c.drawCentredString(width / 2, height - 340, f"Certificate ID: {certificate_uid}")

    # QR Code
    qr = qrcode.make(verification_url)
    qr_path = os.path.join(CERT_DIR, f"{certificate_uid}_qr.png")

    with open(qr_path, "wb") as f:
        qr.save(f)
    c.drawImage(qr_path, width - 180, 100, 120, 120)

    c.save()

    return file_path