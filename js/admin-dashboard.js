class AdminDashboardController {
    constructor() {
        this.storage = {
            students: 'studentsDB',
            teachers: 'facultyMembers',
            sections: 'sectionsDB',
            teacherSubjects: 'teacherSubjects',
            sectionSubjects: 'sectionSubjects'
        };

        this.subjectCatalog = [
            { code: 'IT301', title: 'Web Development II', units: 3 },
            { code: 'IT302', title: 'Database Management Systems', units: 3 },
            { code: 'IT303', title: 'Systems Integration', units: 3 },
            { code: 'IT304', title: 'Mobile App Development', units: 3 },
            { code: 'IT305', title: 'Information Assurance and Security', units: 3 },
            { code: 'IT306', title: 'Capstone Project 1', units: 3 },
            { code: 'CS101', title: 'Introduction to Computing', units: 3 },
            { code: 'GE201', title: 'Purposive Communication', units: 3 }
        ];

        this.defaultSections = [
            { name: 'BSIT-3A', program: 'BSIT', year: '3rd Year', term: '2nd Semester' },
            { name: 'BSIT-3B', program: 'BSIT', year: '3rd Year', term: '2nd Semester' },
            { name: 'BSIT-2A', program: 'BSIT', year: '2nd Year', term: '2nd Semester' },
            { name: 'BSCS-1A', program: 'BSCS', year: '1st Year', term: '2nd Semester' }
        ];

        this.defaultStudents = [
            { id: '2026-001', fullname: 'John Doe', program: 'BSIT', section: 'BSIT-3A', status: 'paid' },
            { id: '2026-002', fullname: 'Maria Clara', program: 'BSIT', section: 'BSIT-3B', status: 'unpaid' }
        ];

        this.defaultTeachers = [
            { username: 't.janedoe', fullname: 'Jane Doe', email: 'jane.doe@lcc.edu', department: 'College of Computer Studies' }
        ];

        this.activeTeacherUsername = null;
        this.activeSectionName = null;
        this.activeStudentId = null;
        this.activeTeacherEditUsername = null;
        this.activeSectionEditName = null;
        this.bootstrapData();
        this.cacheDom();
        this.initEvents();
        this.renderAll();
    }

    cacheDom() {
        this.sidebar = document.getElementById('sidebar');
        this.toggleBtns = document.querySelectorAll('.sidebar-toggle');
        this.navLinks = document.querySelectorAll('.sidebar-nav .sidebar-link:not(.logout-link)');
        this.views = document.querySelectorAll('.view-section');
        this.pageTitle = document.getElementById('page-title');
        this.pageSubtitle = document.getElementById('page-subtitle');

        this.studentsTableBody = document.getElementById('students-table-body');
        this.teachersTableBody = document.getElementById('teachers-table-body');
        this.sectionsTableBody = document.getElementById('sections-table-body');
        this.recentStudentsBody = document.getElementById('recent-students-body');
    }

    bootstrapData() {
        if (!this.getData(this.storage.sections).length) {
            this.setData(this.storage.sections, this.defaultSections);
        }
        if (!this.getData(this.storage.students).length) {
            this.setData(this.storage.students, this.defaultStudents);
        }
        if (!this.getData(this.storage.teachers).length) {
            this.setData(this.storage.teachers, this.defaultTeachers);
        }
        if (!this.getData(this.storage.teacherSubjects).length) {
            this.setData(this.storage.teacherSubjects, []);
        }
        if (!this.getData(this.storage.sectionSubjects).length) {
            this.setData(this.storage.sectionSubjects, []);
        }
    }

    initEvents() {
        this.toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.sidebar) this.sidebar.classList.toggle('sidebar-open');
            });
        });

        this.navLinks.forEach(link => {
            link.addEventListener('click', e => {
                e.preventDefault();
                this.switchView(link);
            });
        });

        document.querySelectorAll('.nav-trigger').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                const target = btn.getAttribute('data-route');
                const link = document.querySelector(`.sidebar-link[data-target="${target}"]`);
                if (link) this.switchView(link);
            });
        });

        document.querySelectorAll('.modal-trigger').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                const targetId = btn.getAttribute('data-modal-target');
                if (targetId === 'manageSubjectsModal') {
                    this.prepareManageSubjectsModal(btn);
                } else if (targetId === 'assignNewSubjectModal') {
                    this.prepareAssignSubjectModal();
                }
                this.openModal(targetId);
            });
        });

        document.querySelectorAll('.modal-close-btn').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                const overlay = btn.closest('.modal-overlay');
                if (overlay) overlay.classList.remove('open');
            });
        });

        window.addEventListener('click', e => {
            document.querySelectorAll('.modal-overlay.open').forEach(overlay => {
                if (e.target === overlay) overlay.classList.remove('open');
            });
        });

        const saveStudentBtn = document.getElementById('btn-save-student');
        if (saveStudentBtn) {
            saveStudentBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleAddStudent();
            });
        }

        const saveTeacherBtn = document.getElementById('btn-save-teacher');
        if (saveTeacherBtn) {
            saveTeacherBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleAddTeacher();
            });
        }

        const saveSectionBtn = document.getElementById('btn-save-section');
        if (saveSectionBtn) {
            saveSectionBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleAddSection();
            });
        }

        const updateStudentBtn = document.getElementById('btn-update-student');
        if (updateStudentBtn) {
            updateStudentBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleUpdateStudent();
            });
        }

        const updateTeacherBtn = document.getElementById('btn-update-teacher');
        if (updateTeacherBtn) {
            updateTeacherBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleUpdateTeacher();
            });
        }

        const updateSectionBtn = document.getElementById('btn-update-section');
        if (updateSectionBtn) {
            updateSectionBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleUpdateSection();
            });
        }

        const assignBtn = document.querySelector('#assignNewSubjectModal .btn-submit');
        if (assignBtn) {
            assignBtn.addEventListener('click', e => {
                e.preventDefault();
                this.handleAssignSubject();
            });
        }
    }

    switchView(clickedLink) {
        this.navLinks.forEach(link => link.classList.remove('active'));
        clickedLink.classList.add('active');

        const targetId = clickedLink.getAttribute('data-target');
        this.views.forEach(view => view.classList.add('hidden'));
        const targetView = document.getElementById(targetId);
        if (targetView) targetView.classList.remove('hidden');

        if (this.pageTitle && this.pageSubtitle) {
            this.pageTitle.textContent = clickedLink.getAttribute('data-title') || 'Admin Dashboard';
            this.pageSubtitle.textContent = clickedLink.getAttribute('data-subtitle') || 'System Overview';
        }

        if (window.innerWidth <= 820 && this.sidebar) {
            this.sidebar.classList.remove('sidebar-open');
        }
    }

    renderAll() {
        this.renderStudents();
        this.renderTeachers();
        this.renderSections();
        this.renderStats();
        this.populateSubjectSelects();
        this.populateSectionSelects();
    }

    renderStats() {
        const students = this.getData(this.storage.students);
        const teachers = this.getData(this.storage.teachers);
        const sections = this.getData(this.storage.sections);

        const statStudents = document.getElementById('stat-students');
        const statTeachers = document.getElementById('stat-teachers');
        const statSections = document.getElementById('stat-sections');

        if (statStudents) statStudents.textContent = students.length;
        if (statTeachers) statTeachers.textContent = teachers.length;
        if (statSections) statSections.textContent = sections.length;
    }

    renderStudents() {
        const students = this.getData(this.storage.students);
        if (!this.studentsTableBody || !this.recentStudentsBody) return;

        this.studentsTableBody.innerHTML = '';
        this.recentStudentsBody.innerHTML = '';

        students.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="subject-code">${student.id}</span></td>
                <td>${student.fullname}</td>
                <td>${student.program} / ${student.section || 'Pending'}</td>
                <td class="text-right">
                    <div class="action-btns justify-end">
                        <button class="btn-action btn-edit">Edit</button>
                        <button class="btn-action btn-delete" data-id="${student.id}">Delete</button>
                    </div>
                </td>
            `;

            row.querySelector('.btn-edit').addEventListener('click', () => {
                this.openEditStudent(student.id);
            });

            row.querySelector('.btn-delete').addEventListener('click', () => {
                this.deleteStudent(student.id);
            });

            this.studentsTableBody.appendChild(row);
        });

        students.slice(0, 5).forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="subject-code">${student.id}</span></td>
                <td>${student.fullname}</td>
                <td>${student.program}</td>
                <td>
                    <span class="access-badge ${student.status === 'paid' ? 'unlocked' : 'locked'}">
                        ${student.status === 'paid' ? 'Paid' : 'Unpaid'}
                    </span>
                </td>
            `;
            this.recentStudentsBody.appendChild(row);
        });

        if (!students.length) {
            this.studentsTableBody.innerHTML = '<tr><td colspan="4" class="text-center">No students found.</td></tr>';
            this.recentStudentsBody.innerHTML = '<tr><td colspan="4" class="text-center">No students yet.</td></tr>';
        }
    }

    renderTeachers() {
        const teachers = this.getData(this.storage.teachers);
        if (!this.teachersTableBody) return;

        this.teachersTableBody.innerHTML = '';

        teachers.forEach(teacher => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="subject-code">${teacher.username}</span></td>
                <td>${teacher.fullname}</td>
                <td>${teacher.email}</td>
                <td>${teacher.department}</td>
                <td class="text-right">
                    <div class="action-btns justify-end">
                        <button class="btn-action btn-edit">Edit</button>
                        <button class="btn-action btn-delete">Delete</button>
                    </div>
                </td>
            `;

            row.querySelector('.btn-edit').addEventListener('click', () => {
                this.openEditTeacher(teacher.username);
            });

            row.querySelector('.btn-delete').addEventListener('click', () => {
                this.deleteTeacher(teacher.username);
            });

            row.querySelector('.btn-access').addEventListener('click', e => {
                e.preventDefault();
                this.activeTeacherUsername = teacher.username;
                const modal = document.getElementById('manageSubjectsModal');
                const title = modal ? modal.querySelector('.modal-title') : null;
                if (title) title.textContent = `Assigned Subjects - ${teacher.fullname}`;
                this.renderSubjectsForAdmin();
                this.openModal('manageSubjectsModal');
            });

            this.teachersTableBody.appendChild(row);
        });

        if (!teachers.length) {
            this.teachersTableBody.innerHTML = '<tr><td colspan="5" class="text-center">No teachers found.</td></tr>';
        }
    }

    renderSections() {
        const sections = this.getData(this.storage.sections);
        if (!this.sectionsTableBody) return;
        const sectionSubjects = this.getData(this.storage.sectionSubjects);

        this.sectionsTableBody.innerHTML = '';

        sections.forEach(section => {
            const assignedCount = sectionSubjects.filter(item => item.sectionName === section.name).length;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="subject-code">${section.name}</span></td>
                <td>${section.program}</td>
                <td>${section.year}</td>
                <td>${section.term}</td>
                <td class="text-right">
                    <div class="action-btns justify-end">
                        <button class="btn-action btn-access">Subjects${assignedCount ? ` (${assignedCount})` : ''}</button>
                        <button class="btn-action btn-edit">Edit</button>
                        <button class="btn-action btn-delete">Delete</button>
                    </div>
                </td>
            `;

            row.querySelector('.btn-access').addEventListener('click', () => {
                this.openSectionSubjects(section.name);
            });

            row.querySelector('.btn-edit').addEventListener('click', () => {
                this.openEditSection(section.name);
            });

            row.querySelector('.btn-delete').addEventListener('click', () => {
                this.deleteSection(section.name);
            });

            this.sectionsTableBody.appendChild(row);
        });

        if (!sections.length) {
            this.sectionsTableBody.innerHTML = '<tr><td colspan="5" class="text-center">No sections found.</td></tr>';
        }
    }

    handleAddStudent() {
        const id = this.valueOf('add-student-id');
        const fullname = this.valueOf('add-student-fullname');
        const program = this.valueOf('add-student-program');
        const section = this.valueOf('add-student-section') || 'Pending';

        if (!id || !fullname) {
            alert('Student ID and Full Name are required.');
            return;
        }

        const students = this.getData(this.storage.students);
        if (students.some(s => s.id === id)) {
            alert('Student ID already exists.');
            return;
        }

        const student = {
            id,
            fullname,
            sex: this.valueOf('add-student-sex') || '',
            bday: this.valueOf('add-student-bday') || '',
            age: this.valueOf('add-student-age') || '',
            address: this.valueOf('add-student-address') || '',
            contact: this.valueOf('add-student-contact') || '',
            email: this.valueOf('add-student-email') || '',
            program: program || 'BSIT',
            section,
            father: this.valueOf('add-student-father') || '',
            fatherContact: this.valueOf('add-student-father-contact') || '',
            mother: this.valueOf('add-student-mother') || '',
            motherContact: this.valueOf('add-student-mother-contact') || '',
            status: 'unpaid'
        };

        students.push(student);
        this.setData(this.storage.students, students);
        this.renderAll();
        this.resetForm('addStudentModal');
        this.closeModal('addStudentModal');
    }

    handleAddTeacher() {
        const username = this.valueOf('teacher-username');
        const fullname = this.valueOf('teacher-fullname');
        const email = this.valueOf('teacher-email');
        const department = this.valueOf('teacher-dept');

        if (!username || !fullname || !email || !department) {
            alert('Please fill out all teacher fields.');
            return;
        }

        const teachers = this.getData(this.storage.teachers);
        if (teachers.some(t => t.username === username)) {
            alert('Teacher username already exists.');
            return;
        }

        teachers.push({ username, fullname, email, department });
        this.setData(this.storage.teachers, teachers);
        this.renderAll();
        this.resetForm('addTeacherModal');
        this.closeModal('addTeacherModal');
    }

    openEditStudent(studentId) {
        const student = this.getData(this.storage.students).find(item => item.id === studentId);
        if (!student) return;

        this.activeStudentId = studentId;
        this.setValue('edit-student-id', student.id);
        this.setValue('edit-student-fullname', student.fullname);
        this.setValue('edit-student-sex', student.sex || 'Male');
        this.setValue('edit-student-bday', student.bday || '');
        this.setValue('edit-student-age', student.age || '');
        this.setValue('edit-student-address', student.address || '');
        this.setValue('edit-student-contact', student.contact || '');
        this.setValue('edit-student-email', student.email || '');
        this.setValue('edit-student-program', student.program || 'BSIT');
        this.setValue('edit-student-father', student.father || '');
        this.setValue('edit-student-father-contact', student.fatherContact || '');
        this.setValue('edit-student-mother', student.mother || '');
        this.setValue('edit-student-mother-contact', student.motherContact || '');

        this.populateSectionSelects();
        this.setValue('edit-student-section', student.section || 'Pending');
        this.openModal('editStudentModal');
    }

    handleUpdateStudent() {
        if (!this.activeStudentId) return;

        const students = this.getData(this.storage.students);
        const index = students.findIndex(item => item.id === this.activeStudentId);
        if (index === -1) return;

        students[index] = {
            ...students[index],
            fullname: this.valueOf('edit-student-fullname'),
            sex: this.valueOf('edit-student-sex'),
            bday: this.valueOf('edit-student-bday'),
            age: this.valueOf('edit-student-age'),
            address: this.valueOf('edit-student-address'),
            contact: this.valueOf('edit-student-contact'),
            email: this.valueOf('edit-student-email'),
            program: this.valueOf('edit-student-program'),
            section: this.valueOf('edit-student-section'),
            father: this.valueOf('edit-student-father'),
            fatherContact: this.valueOf('edit-student-father-contact'),
            mother: this.valueOf('edit-student-mother'),
            motherContact: this.valueOf('edit-student-mother-contact')
        };

        this.setData(this.storage.students, students);
        this.renderAll();
        this.closeModal('editStudentModal');
    }

    openEditTeacher(username) {
        const teacher = this.getData(this.storage.teachers).find(item => item.username === username);
        if (!teacher) return;

        this.activeTeacherEditUsername = username;
        this.setValue('edit-teacher-original-username', username);
        this.setValue('edit-teacher-username', teacher.username);
        this.setValue('edit-teacher-fullname', teacher.fullname);
        this.setValue('edit-teacher-email', teacher.email);
        this.setValue('edit-teacher-dept', teacher.department);
        this.openModal('editTeacherModal');
    }

    handleUpdateTeacher() {
        if (!this.activeTeacherEditUsername) return;

        const teachers = this.getData(this.storage.teachers);
        const index = teachers.findIndex(item => item.username === this.activeTeacherEditUsername);
        if (index === -1) return;

        const nextUsername = this.valueOf('edit-teacher-username');
        if (!nextUsername) {
            alert('Username is required.');
            return;
        }

        if (teachers.some(item => item.username === nextUsername && item.username !== this.activeTeacherEditUsername)) {
            alert('That teacher username already exists.');
            return;
        }

        teachers[index] = {
            username: nextUsername,
            fullname: this.valueOf('edit-teacher-fullname'),
            email: this.valueOf('edit-teacher-email'),
            department: this.valueOf('edit-teacher-dept')
        };

        const subjects = this.getData(this.storage.teacherSubjects).map(item => {
            if (item.teacherUsername === this.activeTeacherEditUsername) {
                return { ...item, teacherUsername: nextUsername };
            }
            return item;
        });

        this.setData(this.storage.teachers, teachers);
        this.setData(this.storage.teacherSubjects, subjects);
        this.renderAll();
        this.closeModal('editTeacherModal');
        this.activeTeacherEditUsername = null;
    }

    openEditSection(sectionName) {
        const section = this.getData(this.storage.sections).find(item => item.name === sectionName);
        if (!section) return;

        this.activeSectionEditName = sectionName;
        this.setValue('edit-sec-original-name', section.name);
        this.setValue('edit-sec-name', section.name);
        this.setValue('edit-sec-program', section.program || 'BSIT');
        this.setValue('edit-sec-year', section.year || '1st Year');
        this.setValue('edit-sec-sem', section.term || '1st Semester');
        this.openModal('editSectionModal');
    }

    handleUpdateSection() {
        if (!this.activeSectionEditName) return;

        const sections = this.getData(this.storage.sections);
        const index = sections.findIndex(item => item.name === this.activeSectionEditName);
        if (index === -1) return;

        const nextName = this.valueOf('edit-sec-name');
        if (!nextName) {
            alert('Section name is required.');
            return;
        }

        if (sections.some(item => item.name === nextName && item.name !== this.activeSectionEditName)) {
            alert('That section already exists.');
            return;
        }

        const previousName = this.activeSectionEditName;
        sections[index] = {
            name: nextName,
            program: this.valueOf('edit-sec-program'),
            year: this.valueOf('edit-sec-year'),
            term: this.valueOf('edit-sec-sem')
        };

        const students = this.getData(this.storage.students).map(student => {
            if (student.section === previousName) {
                return { ...student, section: nextName };
            }
            return student;
        });

        const sectionSubjects = this.getData(this.storage.sectionSubjects).map(item => {
            if (item.sectionName === previousName) {
                return { ...item, sectionName: nextName };
            }
            return item;
        });

        this.setData(this.storage.sections, sections);
        this.setData(this.storage.students, students);
        this.setData(this.storage.sectionSubjects, sectionSubjects);
        this.renderAll();
        this.closeModal('editSectionModal');
        this.activeSectionEditName = null;
    }

    handleAddSection() {
        const name = this.valueOf('add-sec-name');
        const program = this.valueOf('add-sec-program');
        const year = this.valueOf('add-sec-year');
        const term = this.valueOf('add-sec-sem');

        if (!name || !program || !year || !term) {
            alert('Please complete all section fields.');
            return;
        }

        const sections = this.getData(this.storage.sections);
        if (sections.some(s => s.name.toLowerCase() === name.toLowerCase())) {
            alert('Section already exists.');
            return;
        }

        sections.push({ name, program, year, term });
        this.setData(this.storage.sections, sections);
        this.renderAll();
        this.resetForm('addSectionModal');
        this.closeModal('addSectionModal');
    }

    deleteStudent(id) {
        if (!confirm('Delete this student record?')) return;
        const students = this.getData(this.storage.students).filter(s => s.id !== id);
        this.setData(this.storage.students, students);
        this.renderAll();
    }

    deleteTeacher(username) {
        if (!confirm('Delete this teacher record?')) return;
        const teachers = this.getData(this.storage.teachers).filter(t => t.username !== username);
        this.setData(this.storage.teachers, teachers);

        const subjects = this.getData(this.storage.teacherSubjects).filter(s => s.teacherUsername !== username);
        this.setData(this.storage.teacherSubjects, subjects);

        this.renderAll();
    }

    deleteSection(sectionName) {
        if (!confirm('Delete this section?')) return;
        const sections = this.getData(this.storage.sections).filter(s => s.name !== sectionName);
        this.setData(this.storage.sections, sections);

        const sectionSubjects = this.getData(this.storage.sectionSubjects).filter(item => item.sectionName !== sectionName);
        this.setData(this.storage.sectionSubjects, sectionSubjects);

        const students = this.getData(this.storage.students).map(student => {
            if (student.section === sectionName) return { ...student, section: 'Pending' };
            return student;
        });
        this.setData(this.storage.students, students);

        this.renderAll();
    }

    populateSectionSelects() {
        const sections = this.getData(this.storage.sections);
        const ids = ['add-student-section', 'edit-student-section', 'assign-subject-section', 'assign-student-section'];

        ids.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            const current = select.value;
            select.innerHTML = '';

            if (id === 'add-student-section' || id === 'edit-student-section') {
                const pending = document.createElement('option');
                pending.value = 'Pending';
                pending.textContent = 'Pending Assignment';
                select.appendChild(pending);
            } else {
                const placeholder = document.createElement('option');
                placeholder.value = '';
                placeholder.textContent = 'Choose a section...';
                placeholder.disabled = true;
                placeholder.selected = true;
                select.appendChild(placeholder);
            }

            sections.forEach(section => {
                const option = document.createElement('option');
                option.value = section.name;
                option.textContent = section.name;
                select.appendChild(option);
            });

            if (current && [...select.options].some(opt => opt.value === current)) {
                select.value = current;
            }
        });
    }

    prepareManageSubjectsModal(btn) {
        const row = btn.closest('tr');
        if (!row) return;

        const sectionCell = row.querySelector('td:nth-child(1)');
        if (!sectionCell) return;

        this.activeSectionName = sectionCell.textContent.trim();

        const modal = document.getElementById('manageSubjectsModal');
        const title = modal ? modal.querySelector('.modal-title') : null;
        if (title) title.textContent = `Assigned Subjects - ${this.activeSectionName}`;
        this.renderSubjectsForAdmin();
    }

    openSectionSubjects(sectionName) {
        this.activeSectionName = sectionName;
        const modal = document.getElementById('manageSubjectsModal');
        const title = modal ? modal.querySelector('.modal-title') : null;
        if (title) title.textContent = `Assigned Subjects - ${sectionName}`;
        this.renderSubjectsForAdmin();
        this.openModal('manageSubjectsModal');
    }

    prepareAssignSubjectModal() {
        const modal = document.getElementById('assignNewSubjectModal');
        const title = modal ? modal.querySelector('.modal-title') : null;
        const sectionSelect = document.getElementById('assign-subject-section');

        if (title) {
            title.textContent = this.activeSectionName
                ? `Assign Subject to ${this.activeSectionName}`
                : 'Assign Subject to Section';
        }

        if (sectionSelect && this.activeSectionName) {
            sectionSelect.value = this.activeSectionName;
        }
    }

    populateSubjectSelects() {
        const subjectSelect = document.getElementById('assign-subject-code');
        if (!subjectSelect) return;

        const currentValue = subjectSelect.value;
        subjectSelect.innerHTML = '';

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Choose a subject...';
        placeholder.disabled = true;
        placeholder.selected = true;
        subjectSelect.appendChild(placeholder);

        this.subjectCatalog.forEach(subject => {
            const option = document.createElement('option');
            option.value = `${subject.code} - ${subject.title}`;
            option.textContent = `${subject.code} - ${subject.title}`;
            subjectSelect.appendChild(option);
        });

        if (currentValue) {
            subjectSelect.value = currentValue;
        }
    }

    renderSubjectsForAdmin() {
        const tbody = document.querySelector('#manageSubjectsModal .data-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        const allSubjects = this.getData(this.storage.sectionSubjects);
        const subjects = allSubjects.filter(sub => sub.sectionName === this.activeSectionName);

        subjects.forEach(subject => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="subject-code">${subject.code}</span></td>
                <td><strong>${subject.title}</strong></td>
                <td>${subject.units || 3}</td>
                <td class="text-right">
                    <div class="action-btns justify-end">
                        <button class="btn-action btn-delete">Unassign</button>
                    </div>
                </td>
            `;

            row.querySelector('.btn-delete').addEventListener('click', () => {
                const kept = this.getData(this.storage.sectionSubjects).filter(s => {
                    return !(s.sectionName === subject.sectionName && s.code === subject.code);
                });
                this.setData(this.storage.sectionSubjects, kept);
                this.renderSubjectsForAdmin();
            });

            tbody.appendChild(row);
        });

        if (!subjects.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">No assigned subjects.</td></tr>';
        }
    }

    handleAssignSubject() {
        const sectionSelect = document.getElementById('assign-subject-section');
        const subjectSelect = document.getElementById('assign-subject-code');
        const sectionName = sectionSelect ? sectionSelect.value : '';
        const subjectValue = subjectSelect ? subjectSelect.value : '';

        if (!sectionName) {
            alert('Please select a section.');
            return;
        }

        if (!subjectValue) {
            alert('Please choose a subject.');
            return;
        }

        const [code, ...titleParts] = subjectValue.split(' - ');
        const title = titleParts.join(' - ') || subjectValue;
        const subjectMeta = this.subjectCatalog.find(item => item.code === code);

        const saved = this.getData(this.storage.sectionSubjects);
        const duplicate = saved.some(item => {
            return item.sectionName === sectionName && item.code === code;
        });

        if (duplicate) {
            alert('This subject is already assigned to the selected section.');
            return;
        }

        saved.push({
            sectionName,
            code,
            title,
            units: subjectMeta ? subjectMeta.units : 3
        });
        this.setData(this.storage.sectionSubjects, saved);

        if (subjectSelect) subjectSelect.selectedIndex = 0;
        if (sectionSelect && !this.activeSectionName) sectionSelect.selectedIndex = 0;

        this.closeModal('assignNewSubjectModal');
        this.renderSubjectsForAdmin();
        this.renderSections();
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('open');
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('open');
    }

    resetForm(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        const fields = modal.querySelectorAll('input, select, textarea');
        fields.forEach(field => {
            if (field.tagName === 'SELECT') field.selectedIndex = 0;
            else field.value = '';
        });
    }

    valueOf(id) {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
    }

    setValue(id, value) {
        const el = document.getElementById(id);
        if (el) el.value = value;
    }

    getData(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (e) {
            return [];
        }
    }

    setData(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AdminDashboardController();
});
