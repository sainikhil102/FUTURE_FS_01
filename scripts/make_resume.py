"""Rebuild the resume PDF.
pip install reportlab, set CONTACT_EMAIL, then run: python scripts/make_resume.py"""
import os
from xml.sax.saxutils import escape
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph

s = getSampleStyleSheet()
for st in (s['Normal'], s['Bullet']):
    st.fontSize, st.leading = 9.5, 12.5
s['Heading2'].fontSize, s['Heading2'].spaceBefore, s['Heading2'].spaceAfter = 11.5, 7, 3
story = []
P = lambda t, k='Normal': story.append(Paragraph(t, s[k]))
B = lambda *items: [story.append(Paragraph(i, s['Bullet'], bulletText='•')) for i in items]

P('KURMADASU SAI NIKHIL', 'Title')
P('Computer Science Engineering (AI &amp; ML) | Aspiring Full Stack Developer')
contact = os.environ.get('CONTACT_EMAIL', '')
P('Hyderabad, Telangana, India' + (' | ' + escape(contact) if contact else ''))
P('<link href="https://www.linkedin.com/in/sai-nikhil-kurmadasu-61a653380">linkedin.com/in/sai-nikhil-kurmadasu-61a653380</link> | <link href="https://github.com/sainikhil102">github.com/sainikhil102</link>')
P('PROFESSIONAL SUMMARY', 'Heading2')
P('Motivated Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning, with a CGPA of 8.5. Foundational programming knowledge in Python, C and Java, along with HTML, CSS and JavaScript. Interested in full-stack development, artificial intelligence and building practical technology solutions. Selected for a Full Stack Developer internship, with a strong willingness to learn and contribute to real-world software projects.')
P('EDUCATION', 'Heading2')
P('<b>B.Tech, Computer Science and Engineering (AI &amp; ML)</b><br/>Vignan Institute of Technology &amp; Science, Deshmukhi, Hyderabad<br/>CGPA: 8.5 | Expected graduation: 2029')
P('TECHNICAL SKILLS', 'Heading2')
B('Programming languages: Python, C, Java', 'Frontend: HTML, CSS, JavaScript', 'Libraries: NumPy', 'Database: SQL', 'Interests: Full Stack Development, AI, Machine Learning, Computer Vision, Software Development')
P('PROJECTS', 'Heading2')
P('<b>AI Virtual Mouse</b>')
B('Developed a Python virtual mouse application using hand gesture recognition.', 'Used OpenCV for real-time hand tracking and PyAutoGUI for mouse operations.', 'Implemented touchless interaction to improve accessibility.')
P('<b>Expense Tracker</b>')
B('Developed an application to record and organize expenses and monitor spending patterns.')
P('<b>AI Resume Analyzer</b>')
B('Developed an AI-based application that identifies relevant skills and keywords in resumes to help users evaluate job relevance.')
P('INTERNSHIP EXPERIENCE', 'Heading2')
P('<b>Full Stack Developer Intern, Future Interns</b> | 1 month, from 11 December 2026')
B('Exploring website themes, frontend design concepts and modern web technologies.', 'Undertaking practical assignments to strengthen web development fundamentals.', 'Developing technical research, problem-solving and collaboration skills.')
P('SOFT SKILLS', 'Heading2')
P('Problem solving, team collaboration, communication, adaptability, time management, continuous learning')
P('CAREER OBJECTIVE', 'Heading2')
P('To build a successful career in software development by applying programming fundamentals, exploring modern full-stack technologies and developing innovative AI-powered applications.')

SimpleDocTemplate('public/assets/Sai_Nikhil_Resume.pdf', pagesize=A4, topMargin=36, bottomMargin=36,
                  leftMargin=45, rightMargin=45, title='Kurmadasu Sai Nikhil - Resume', author='Kurmadasu Sai Nikhil').build(story)
