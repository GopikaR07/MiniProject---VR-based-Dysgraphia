import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pdf_report(
    child_name: str,
    current_difficulty: int,
    total_sessions: int,
    avg_acc: float,
    avg_smooth: float,
    history: list,
    range_type: str = "week",
    age: int = 7,
    gender: str = "Unspecified",
    dominant_hand: str = "Right",
    strong_area: str = "Circle & Geometric Shapes",
    weak_area: str = "Letter B & Sharp Curves",
    therapist_notes: str = "Patient shows steady progress in motor coordination. Continue daily therapy plan."
) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    story = []
    styles = getSampleStyleSheet()

    # Title & Header Styles
    title_style = ParagraphStyle('TitleStyle', parent=styles['Heading1'], fontName='Helvetica-Bold', fontSize=20, textColor=colors.HexColor("#1e1b4b"), spaceAfter=4)
    subtitle_style = ParagraphStyle('SubtitleStyle', parent=styles['Normal'], fontName='Helvetica', fontSize=10, textColor=colors.HexColor("#64748b"), spaceAfter=12)
    heading2_style = ParagraphStyle('Heading2Style', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=12, textColor=colors.HexColor("#334155"), spaceBefore=10, spaceAfter=6)
    label_style = ParagraphStyle('LabelStyle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9, textColor=colors.HexColor("#475569"))
    val_style = ParagraphStyle('ValStyle', parent=styles['Normal'], fontName='Helvetica', fontSize=9, textColor=colors.HexColor("#0f172a"))

    story.append(Paragraph("Adaptive Handwriting Rehabilitation — Clinical Report", title_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%B %d, %Y')} | Assessment Range: {range_type.capitalize()}ly", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#6366f1"), spaceAfter=12))

    # Child Information Card Table
    child_info_data = [
        [
            Paragraph("<b>Child Name:</b>", label_style), Paragraph(child_name, val_style),
            Paragraph("<b>Current Level:</b>", label_style), Paragraph(f"Level {current_difficulty}", val_style)
        ],
        [
            Paragraph("<b>Age / Gender:</b>", label_style), Paragraph(f"{age} yrs ({gender})", val_style),
            Paragraph("<b>Dominant Hand:</b>", label_style), Paragraph(f"{dominant_hand} Handed", val_style)
        ]
    ]
    info_table = Table(child_info_data, colWidths=[90, 160, 100, 170])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 10))

    # KPI Summary Cards Table
    summary_data = [
        [
            Paragraph(f"<b>Total Sessions</b><br/><font size=14 color='#1e1b4b'><b>{total_sessions}</b></font>", styles['Normal']),
            Paragraph(f"<b>Avg Accuracy</b><br/><font size=14 color='#10b981'><b>{avg_acc:.1f}%</b></font>", styles['Normal']),
            Paragraph(f"<b>Avg Smoothness</b><br/><font size=14 color='#ec4899'><b>{avg_smooth:.2f}</b></font>", styles['Normal']),
            Paragraph(f"<b>AI Status</b><br/><font size=14 color='#6366f1'><b>Active</b></font>", styles['Normal'])
        ]
    ]
    summary_table = Table(summary_data, colWidths=[130, 130, 130, 130])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f1f5f9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 10))

    # Clinical Analysis: Strong & Weak Areas + AI Recommendation
    story.append(Paragraph("Clinical Analysis & Functional Insights", heading2_style))
    
    insights_data = [
        [Paragraph("<b>Strong Performance Areas:</b>", label_style), Paragraph(strong_area, val_style)],
        [Paragraph("<b>Areas Needing Focus:</b>", label_style), Paragraph(weak_area, val_style)],
        [Paragraph("<b>Suggested Exercises:</b>", label_style), Paragraph("Circle (Level 1), Letter A (Level 3), Infinity Loop (Level 5)", val_style)],
        [Paragraph("<b>Therapist Notes:</b>", label_style), Paragraph(therapist_notes, val_style)]
    ]
    insights_table = Table(insights_data, colWidths=[150, 370])
    insights_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ffffff")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(insights_table)
    story.append(Spacer(1, 10))

    # Recent Session History Table
    story.append(Paragraph("Session History & Progression Log", heading2_style))
    table_data = [["Session", "Quality", "Accuracy", "Smoothness", "Level", "AI Recommendation"]]

    for i, s in enumerate(history[-15:], 1):
        ts_str = s.timestamp.strftime("%b %d %H:%M") if hasattr(s.timestamp, 'strftime') else str(s.timestamp)[:16]
        table_data.append([
            f"#{i} ({ts_str})",
            str(getattr(s, 'quality_label', 'Good')),
            f"{float(getattr(s, 'accuracy', 80.0)):.1f}%",
            f"{float(getattr(s, 'smoothness', 0.7)):.2f}",
            f"Level {getattr(s, 'difficulty', current_difficulty)}",
            str(getattr(s, 'recommendation', 'Maintain'))
        ])

    history_table = Table(table_data, colWidths=[110, 80, 80, 80, 70, 100])
    history_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#1e293b")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#f8fafc")]),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(history_table)

    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
