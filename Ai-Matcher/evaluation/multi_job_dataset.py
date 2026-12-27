
# Multi-job evaluation dataset for Hirenza Honours Project

# Relevance grades:
# 0 = Irrelevant
# 1 = Weak
# 2 = Good
# 3 = Ideal


JOBS = [
    {
        "id": "J1",
        "title": "Full Stack Developer",
        "required_skills": {
            "JavaScript": 3.0,
            "React": 3.0,
            "Node.js": 2.0,
            "PostgreSQL": 1.0
        },
        "min_experience": 2.0,
        "min_education": "bachelors",
        "location": "Ranchi",
        "remote_ok": False,
        "meta": {
            "job_type": "full-time",
            "salary": 800000,
            "constraints": {
                "experience": "minimum",
                "education": "minimum",
                "location": "soft",
                "salary": "soft",
                "job_type": "required"
            }
        },
        "semantic_text": (
            "Full stack developer with JavaScript, React, "
            "Node.js and PostgreSQL. Minimum two years "
            "experience. Bachelor's degree. Ranchi."
        )
    },
    {
        "id": "J2",
        "title": "Python Backend Developer",
        "required_skills": {
            "Python": 3.0,
            "Django": 3.0,
            "REST API": 2.0,
            "PostgreSQL": 1.0
        },
        "min_experience": 2.0,
        "min_education": "bachelors",
        "location": "Bengaluru",
        "remote_ok": True,
        "meta": {
            "job_type": "full-time",
            "salary": 900000,
            "constraints": {
                "experience": "minimum",
                "education": "minimum",
                "location": "soft",
                "salary": "soft",
                "job_type": "required"
            }
        },
        "semantic_text": (
            "Backend developer required with Python, Django, "
            "REST API and PostgreSQL skills. Two years "
            "experience. Bachelor's degree. Bengaluru or remote."
        )
    },
    {
        "id": "J3",
        "title": "Machine Learning Engineer",
        "required_skills": {
            "Python": 3.0,
            "Machine Learning": 3.0,
            "TensorFlow": 2.0,
            "SQL": 1.0
        },
        "min_experience": 1.0,
        "min_education": "bachelors",
        "location": "Hyderabad",
        "remote_ok": True,
        "meta": {
            "job_type": "full-time",
            "salary": 1000000,
            "constraints": {
                "experience": "minimum",
                "education": "minimum",
                "location": "soft",
                "salary": "soft",
                "job_type": "required"
            }
        },
        "semantic_text": (
            "Machine learning engineer with Python, "
            "machine learning, TensorFlow and SQL. "
            "One year experience. Bachelor's degree."
        )
    },

    {
        "id": "J4",
        "title": "Frontend Developer",
        "required_skills": {
            "JavaScript": 3.0,
            "React": 3.0,
            "HTML": 2.0,
            "CSS": 2.0
        },
        "min_experience": 1.0,
        "min_education": "bachelors",
        "location": "Delhi",
        "remote_ok": True,
        "job_type": "full-time",
        "salary": 700000,
        "semantic_text": "Frontend Developer with React, JavaScript, HTML and CSS experience. Builds responsive user interfaces."
    },
    {
        "id": "J5",
        "title": "Java Backend Developer",
        "required_skills": {
            "Java": 3.0,
            "Spring Boot": 3.0,
            "MySQL": 2.0,
            "REST API": 2.0
        },
        "min_experience": 2.0,
        "min_education": "bachelors",
        "location": "Bengaluru",
        "remote_ok": False,
        "job_type": "full-time",
        "salary": 850000,
        "semantic_text": "Java Backend Developer experienced in Spring Boot, MySQL and REST API development."
    },
    {
        "id": "J6",
        "title": "Data Analyst",
        "required_skills": {
            "Python": 2.0,
            "SQL": 3.0,
            "Excel": 2.0,
            "Power BI": 2.0
        },
        "min_experience": 1.0,
        "min_education": "bachelors",
        "location": "Pune",
        "remote_ok": True,
        "job_type": "full-time",
        "salary": 650000,
        "semantic_text": "Data Analyst using Python, SQL, Excel and Power BI for reporting and data analysis."
    },
    {
        "id": "J7",
        "title": "DevOps Engineer",
        "required_skills": {
            "Docker": 3.0,
            "Kubernetes": 3.0,
            "AWS": 2.0,
            "Linux": 2.0
        },
        "min_experience": 2.0,
        "min_education": "bachelors",
        "location": "Hyderabad",
        "remote_ok": True,
        "job_type": "full-time",
        "salary": 1100000,
        "semantic_text": "DevOps Engineer working with Docker, Kubernetes, AWS and Linux infrastructure."
    },
    {
        "id": "J8",
        "title": "Cybersecurity Analyst",
        "required_skills": {
            "Linux": 2.0,
            "Networking": 3.0,
            "Python": 2.0,
            "Cybersecurity": 3.0
        },
        "min_experience": 1.0,
        "min_education": "bachelors",
        "location": "Delhi",
        "remote_ok": False,
        "job_type": "full-time",
        "salary": 750000,
        "semantic_text": "Cybersecurity Analyst focused on network security, Linux, Python and security monitoring."
    },
    {
        "id": "J9",
        "title": "Mobile App Developer",
        "required_skills": {
            "Kotlin": 3.0,
            "Android": 3.0,
            "Java": 2.0,
            "Firebase": 2.0
        },
        "min_experience": 1.0,
        "min_education": "bachelors",
        "location": "Ranchi",
        "remote_ok": True,
        "job_type": "full-time",
        "salary": 700000,
        "semantic_text": "Android Mobile App Developer experienced in Kotlin, Java and Firebase."
    },
    {
        "id": "J10",
        "title": "QA Automation Engineer",
        "required_skills": {
            "Python": 2.0,
            "Selenium": 3.0,
            "Pytest": 3.0,
            "API Testing": 2.0
        },
        "min_experience": 1.0,
        "min_education": "bachelors",
        "location": "Bengaluru",
        "remote_ok": True,
        "job_type": "full-time",
        "salary": 750000,
        "semantic_text": "QA Automation Engineer using Python, Selenium, Pytest and API testing frameworks."
    }
]


CANDIDATES = [
    {
        "id": "C1",
        "skills": ["JavaScript", "ReactJS", "Node.js", "PostgreSQL"],
        "experience_years": 3,
        "education": "bachelors",
        "location": "Ranchi",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 700000
        },
        "semantic_text": (
            "Full stack developer skilled in JavaScript, React, "
            "Node.js and PostgreSQL. Three years experience. "
            "Bachelor's degree. Based in Ranchi."
        )
    },
    {
        "id": "C2",
        "skills": ["Python", "Django", "REST API", "PostgreSQL"],
        "experience_years": 3,
        "education": "bachelors",
        "location": "Bengaluru",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 850000
        },
        "semantic_text": (
            "Python backend developer experienced in Django, "
            "REST APIs and PostgreSQL. Three years experience. "
            "Bachelor's degree. Based in Bengaluru."
        )
    },
    {
        "id": "C3",
        "skills": ["Python", "Machine Learning", "TensorFlow", "SQL"],
        "experience_years": 2,
        "education": "masters",
        "location": "Hyderabad",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 900000
        },
        "semantic_text": (
            "Machine learning engineer skilled in Python, "
            "TensorFlow, machine learning and SQL. Two years "
            "experience. Master's degree. Hyderabad."
        )
    },
    {
        "id": "C4",
        "skills": ["JavaScript", "React", "HTML", "CSS"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Delhi",
        "preferences": {
            "job_type": "intern",
            "min_salary": 300000
        },
        "semantic_text": (
            "Frontend developer skilled in JavaScript, React, "
            "HTML and CSS. One year experience. Bachelor's degree."
        )
    },
    {
        "id": "C5",
        "skills": ["Python", "Flask", "SQL", "Machine Learning"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Pune",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 750000
        },
        "semantic_text": (
            "Python developer familiar with Flask, SQL and "
            "machine learning. One year experience. "
            "Bachelor's degree. Based in Pune."
        )
    },
    {
        "id": "C6",
        "skills": ["Java", "Spring Boot", "MySQL"],
        "experience_years": 4,
        "education": "bachelors",
        "location": "Bengaluru",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 800000
        },
        "semantic_text": (
            "Java backend developer with Spring Boot and "
            "MySQL experience. Four years experience. "
            "Bachelor's degree. Bengaluru."
        )
    },
    {
        "id": "C7",
        "skills": ["JavaScript", "React", "Node.js", "MongoDB"],
        "experience_years": 0.5,
        "education": "bachelors",
        "location": "Ranchi",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 500000
        },
        "semantic_text": (
            "Junior full stack developer with JavaScript, React, "
            "Node.js and MongoDB skills. Six months experience. "
            "Bachelor's degree. Based in Ranchi."
        )
    },
    {
        "id": "C8",
        "skills": ["Python", "Django", "Flask", "REST API"],
        "experience_years": 0.5,
        "education": "bachelors",
        "location": "Delhi",
        "preferences": {
            "job_type": "intern",
            "min_salary": 300000
        },
        "semantic_text": (
            "Junior Python backend developer familiar with Django, "
            "Flask and REST APIs. Six months experience. "
            "Bachelor's degree. Based in Delhi."
        )
    },
    {
        "id": "C9",
        "skills": ["Python", "TensorFlow", "PyTorch", "SQL"],
        "experience_years": 0.5,
        "education": "bachelors",
        "location": "Hyderabad",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 500000
        },
        "semantic_text": (
            "Junior machine learning developer skilled in Python, "
            "TensorFlow, PyTorch and SQL. Six months experience. "
            "Bachelor's degree. Based in Hyderabad."
        )
    },
    {
        "id": "C10",
        "skills": ["JavaScript", "React", "Node.js", "PostgreSQL"],
        "experience_years": 5,
        "education": "masters",
        "location": "Bengaluru",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 1500000
        },
        "semantic_text": (
            "Senior full stack developer with JavaScript, React, "
            "Node.js and PostgreSQL expertise. Five years "
            "experience. Master's degree. Based in Bengaluru."
        )
    },
    {
        "id": "C11",
        "skills": ["Python", "Django", "React", "PostgreSQL"],
        "experience_years": 4,
        "education": "masters",
        "location": "Pune",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 950000
        },
        "semantic_text": (
            "Experienced software engineer working with Python, "
            "Django, React and PostgreSQL. Four years experience. "
            "Master's degree. Based in Pune."
        )
    },
    {
        "id": "C12",
        "skills": ["Python", "Machine Learning", "Scikit-learn", "SQL"],
        "experience_years": 3,
        "education": "bachelors",
        "location": "Chennai",
        "preferences": {
            "job_type": "full-time",
            "min_salary": 850000
        },
        "semantic_text": (
            "Machine learning engineer experienced in Python, "
            "Scikit-learn, machine learning and SQL. Three years "
            "experience. Bachelor's degree. Based in Chennai."
        )
    },

    {
        "id": "C13",
        "skills": ["JavaScript", "React", "HTML", "CSS"],
        "experience_years": 2,
        "education": "bachelors",
        "location": "Delhi",
        "preferences": {"job_type": "full-time", "min_salary": 600000},
        "semantic_text": "Frontend developer skilled in JavaScript, React, HTML and CSS. Two years of experience. Bachelor's degree. Based in Delhi."
    },
    {
        "id": "C14",
        "skills": ["Java", "Spring Boot", "MySQL", "REST API"],
        "experience_years": 3,
        "education": "bachelors",
        "location": "Bengaluru",
        "preferences": {"job_type": "full-time", "min_salary": 800000},
        "semantic_text": "Java backend developer experienced in Spring Boot, MySQL and REST API development. Three years of experience. Based in Bengaluru."
    },
    {
        "id": "C15",
        "skills": ["Python", "SQL", "Excel", "Power BI"],
        "experience_years": 2,
        "education": "bachelors",
        "location": "Pune",
        "preferences": {"job_type": "full-time", "min_salary": 600000},
        "semantic_text": "Data analyst with Python, SQL, Excel and Power BI skills. Two years of data analysis experience. Based in Pune."
    },
    {
        "id": "C16",
        "skills": ["Docker", "Kubernetes", "AWS", "Linux"],
        "experience_years": 3,
        "education": "bachelors",
        "location": "Hyderabad",
        "preferences": {"job_type": "full-time", "min_salary": 1000000},
        "semantic_text": "DevOps engineer experienced in Docker, Kubernetes, AWS and Linux infrastructure. Three years of experience. Based in Hyderabad."
    },
    {
        "id": "C17",
        "skills": ["Linux", "Networking", "Python", "Cybersecurity"],
        "experience_years": 2,
        "education": "bachelors",
        "location": "Delhi",
        "preferences": {"job_type": "full-time", "min_salary": 700000},
        "semantic_text": "Cybersecurity analyst skilled in Linux, networking, Python and security monitoring. Two years of experience. Based in Delhi."
    },
    {
        "id": "C18",
        "skills": ["Kotlin", "Android", "Java", "Firebase"],
        "experience_years": 2,
        "education": "bachelors",
        "location": "Ranchi",
        "preferences": {"job_type": "full-time", "min_salary": 650000},
        "semantic_text": "Android mobile app developer experienced in Kotlin, Java and Firebase. Two years of experience. Based in Ranchi."
    },
    {
        "id": "C19",
        "skills": ["Python", "Selenium", "Pytest", "API Testing"],
        "experience_years": 2,
        "education": "bachelors",
        "location": "Bengaluru",
        "preferences": {"job_type": "full-time", "min_salary": 700000},
        "semantic_text": "QA automation engineer using Python, Selenium, Pytest and API testing. Two years of experience. Based in Bengaluru."
    },
    {
        "id": "C20",
        "skills": ["Python", "Django", "REST API", "PostgreSQL"],
        "experience_years": 4,
        "education": "masters",
        "location": "Bengaluru",
        "preferences": {"job_type": "full-time", "min_salary": 900000},
        "semantic_text": "Python backend developer experienced in Django, REST APIs and PostgreSQL. Four years of experience. Master's degree."
    },
    {
        "id": "C21",
        "skills": ["Python", "TensorFlow", "PyTorch", "SQL"],
        "experience_years": 3,
        "education": "masters",
        "location": "Hyderabad",
        "preferences": {"job_type": "full-time", "min_salary": 900000},
        "semantic_text": "Machine learning engineer skilled in Python, TensorFlow, PyTorch and SQL. Three years of experience. Master's degree."
    },
    {
        "id": "C22",
        "skills": ["JavaScript", "React", "Node.js", "MongoDB"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Ranchi",
        "preferences": {"job_type": "full-time", "min_salary": 500000},
        "semantic_text": "Junior full stack developer with JavaScript, React, Node.js and MongoDB skills. One year of experience."
    },
    {
        "id": "C23",
        "skills": ["Python", "Flask", "SQL", "Machine Learning"],
        "experience_years": 2,
        "education": "bachelors",
        "location": "Pune",
        "preferences": {"job_type": "full-time", "min_salary": 600000},
        "semantic_text": "Python developer experienced in Flask, SQL and basic machine learning. Two years of experience."
    },
    {
        "id": "C24",
        "skills": ["Java", "Spring Boot", "MySQL", "Docker"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Delhi",
        "preferences": {"job_type": "internship", "min_salary": 300000},
        "semantic_text": "Junior Java developer familiar with Spring Boot, MySQL and Docker. One year of experience. Seeking internship opportunities."
    },
    {
        "id": "C25",
        "skills": ["Python", "SQL", "Power BI", "Excel"],
        "experience_years": 0.5,
        "education": "bachelors",
        "location": "Chennai",
        "preferences": {"job_type": "internship", "min_salary": 250000},
        "semantic_text": "Entry-level data analyst familiar with Python, SQL, Power BI and Excel. Seeking internship opportunities."
    },
    {
        "id": "C26",
        "skills": ["AWS", "Linux", "Docker", "Jenkins"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Hyderabad",
        "preferences": {"job_type": "full-time", "min_salary": 650000},
        "semantic_text": "Junior DevOps engineer familiar with AWS, Linux, Docker and Jenkins. One year of experience."
    },
    {
        "id": "C27",
        "skills": ["HTML", "CSS", "JavaScript", "Figma"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Delhi",
        "preferences": {"job_type": "internship", "min_salary": 250000},
        "semantic_text": "Frontend developer with HTML, CSS, JavaScript and Figma knowledge. One year of experience. Seeking internship."
    },
    {
        "id": "C28",
        "skills": ["Python", "Networking", "Linux", "SQL"],
        "experience_years": 1,
        "education": "bachelors",
        "location": "Ranchi",
        "preferences": {"job_type": "full-time", "min_salary": 500000},
        "semantic_text": "Junior technical professional familiar with Python, networking, Linux and SQL. One year of experience."
    },
    {
        "id": "C29",
        "skills": ["Kotlin", "Android", "Firebase", "SQLite"],
        "experience_years": 0.5,
        "education": "bachelors",
        "location": "Pune",
        "preferences": {"job_type": "internship", "min_salary": 250000},
        "semantic_text": "Entry-level Android developer familiar with Kotlin, Firebase and SQLite. Seeking mobile development internship."
    },
    {
        "id": "C30",
        "skills": ["Python", "Selenium", "Java", "API Testing"],
        "experience_years": 3,
        "education": "masters",
        "location": "Bengaluru",
        "preferences": {"job_type": "full-time", "min_salary": 800000},
        "semantic_text": "QA automation engineer experienced in Python, Selenium, Java and API testing. Three years of experience."
    }

]


# Synthetic relevance judgments.
# These labels are provisional and should be reviewed
# before using the results as research conclusions.

# Candidate order: C1, C2, ... C30
CANDIDATE_IDS = [candidate["id"] for candidate in CANDIDATES]

# Each list below contains 30 grades in candidate ID order.
RELEVANCE = {
    "J1": dict(zip(CANDIDATE_IDS, [
        3, 0, 0, 2, 0, 0, 1, 0, 0, 2,
        1, 0, 2, 0, 0, 0, 0, 0, 0, 0,
        0, 2, 0, 0, 0, 0, 0, 0, 0, 0
    ])),

    "J2": dict(zip(CANDIDATE_IDS, [
        0, 3, 0, 0, 2, 1, 0, 0, 0, 0,
        2, 0, 0, 1, 1, 0, 1, 0, 1, 3,
        1, 0, 2, 0, 0, 0, 0, 1, 0, 1
    ])),

    "J3": dict(zip(CANDIDATE_IDS, [
        0, 1, 3, 0, 2, 0, 0, 0, 1, 0,
        1, 2, 0, 0, 1, 0, 1, 0, 1, 0,
        3, 0, 2, 0, 0, 0, 0, 1, 0, 1
    ])),

    "J4": dict(zip(CANDIDATE_IDS, [
        2, 0, 0, 0, 0, 0, 1, 0, 0, 2,
        1, 0, 3, 0, 0, 0, 0, 0, 0, 0,
        0, 2, 0, 0, 0, 0, 0, 0, 0, 0
    ])),
    "J5": dict(zip(CANDIDATE_IDS, [
        0, 0, 0, 0, 0, 3, 0, 0, 0, 0,
        0, 0, 0, 3, 0, 0, 0, 1, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 1
    ])),
    
    "J6": dict(zip(CANDIDATE_IDS, [
        0, 1, 2, 0, 2, 0, 0, 0, 1, 0,
        1, 2, 0, 0, 3, 0, 1, 0, 1, 1,
        2, 0, 2, 0, 0, 0, 0, 1, 0, 1
    ])),

    "J7": dict(zip(CANDIDATE_IDS, [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 3, 1, 0, 0, 0,
        0, 0, 0, 0, 0, 2, 0, 1, 0, 0
    ])),

    "J8": dict(zip(CANDIDATE_IDS, [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 1, 3, 0, 0, 0,
        0, 0, 0, 0, 0, 1, 0, 2, 0, 0
    ])),

    "J9": dict(zip(CANDIDATE_IDS, [
        0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
        0, 0, 0, 1, 0, 0, 0, 3, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    ])),

    "J10": dict(zip(CANDIDATE_IDS, [
        0, 0, 0, 0, 1, 0, 0, 1, 0, 0,
        0, 0, 0, 0, 1, 0, 0, 0, 3, 1,
        0, 0, 1, 0, 0, 0, 0, 1, 0, 3
    ]))
}

RELEVANCE_RUBRIC = {
    3: "Highly Relevant - Strong skill match and satisfies essential job requirements.",
    2: "Relevant - Good skill match with minor gaps.",
    1: "Weakly Relevant - Partial skill match with significant gaps.",
    0: "Irrelevant - Insufficient match for the job."
}

# Snapshot of the complete provisional relevance labels.
RELEVANCE_ORIGINAL = {
    job_id: labels.copy()
    for job_id, labels in RELEVANCE.items()
}
