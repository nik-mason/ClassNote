// assets/js/app.js

// 🔑 현재 활성화된 화면 ID를 저장하는 변수
let currentScreenId = 'splash-screen'; 
let validPasswords = {}; 
let allStudents = {}; 
let selectedGradeClass = null; // 인증된 학급 코드 (예: '0603')

// ✨ 임시 저장소: 공지사항과 숙제 데이터 (학급별로 관리)
let allNotices = {};   // {'0603': [{...}, {...}], '0501': [...] }
let allHomeworks = {}; // {'0603': [{...}, {...}], '0501': [...] }


// --- [Utility Functions: 데이터 관리] ---

// 💡 로컬 스토리지에서 데이터를 로드하는 함수
function loadDataFromStorage() {
    const storedNotices = localStorage.getItem('clno_notices');
    const storedHomeworks = localStorage.getItem('clno_homeworks');
    
    if (storedNotices) {
        allNotices = JSON.parse(storedNotices);
    }
    if (storedHomeworks) {
        allHomeworks = JSON.parse(storedHomeworks);
    }
}

// 💡 로컬 스토리지에 현재 데이터를 저장하는 함수
function saveDataToStorage() {
    localStorage.setItem('clno_notices', JSON.stringify(allNotices));
    localStorage.setItem('clno_homeworks', JSON.stringify(allHomeworks));
}


// --- [Utility Functions: 데이터 파일 로드] ---

// schools.json 파일을 불러와서 학교 데이터를 가져오는 함수
async function fetchSchools() {
    try {
        const response = await fetch('../schools.json'); 
        if (!response.ok) {
            throw new Error(`학교 데이터 로드 실패! HTTP status: ${response.status}.`);
        }
        const data = await response.json();
        return data.schools;
    } catch (error) {
        console.error("학교 데이터를 불러오는 데 실패했습니다:", error);
        return []; 
    }
}

// 비밀번호 데이터를 불러오는 함수
async function fetchPasswords() {
    try {
        const response = await fetch('../passwords.json'); 
        if (!response.ok) {
            console.error("비밀번호 데이터 로드 실패!");
            throw new Error(`비밀번호 데이터 로드 실패! HTTP status: ${response.status}.`);
        }
        const data = await response.json();
        return data || {}; 
    } catch (error) {
        console.error("비밀번호 데이터를 불러오는 데 실패했습니다:", error);
        return {};
    }
}

// 학생 데이터를 불러오는 함수
async function fetchStudents() {
    try {
        const response = await fetch('../students.json'); 
        if (!response.ok) {
            console.error("학생 데이터 로드 실패!");
            throw new Error(`학생 데이터 로드 실패! HTTP status: ${response.status}.`);
        }
        const data = await response.json();
        return data || {}; 
    } catch (error) {
        console.error("학생 데이터를 불러오는 데 실패했습니다:", error);
        return {};
    }
}

// 학교 목록 렌더링 함수
function renderSchoolList(schools) {
    const schoolList = document.getElementById('school-list');
    schoolList.innerHTML = ''; 
    
    if (schools.length === 0) {
        schoolList.innerHTML = '<li style="text-align: center; padding: 20px;">검색 결과가 없습니다.</li>';
        return;
    }
    
    // ✨ 수정됨: 모든 학교를 반복하여 리스트에 추가
    schools.forEach(school => {
        const listItem = document.createElement('li');
        listItem.className = 'school-item';
        listItem.dataset.id = school.id;
        
        listItem.innerHTML = `
            <span>${school.name}</span>
            <button class="select-button" data-id="${school.id}">선택</button>
        `;
        schoolList.appendChild(listItem);
    });
}

// 물결 효과 함수 (변경 없음)
function createRipple(event) {
    const button = event.currentTarget; 
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
    
    circle.classList.add('ripple');
    
    const existingRipple = button.querySelector('.ripple');
    if (existingRipple) {
        existingRipple.remove();
    }
    
    button.appendChild(circle);

    circle.addEventListener('animationend', () => {
        circle.remove();
    }, { once: true });
}

// 모달 함수 (변경 없음)
function showModal(message, callback) {
    const modal = document.getElementById('custom-modal');
    const messageElement = document.getElementById('modal-message');
    const closeButton = document.getElementById('modal-close-btn');

    messageElement.textContent = message;
    modal.classList.remove('hidden');
    modal.style.opacity = '1';
    
    closeButton.onclick = null;

    closeButton.onclick = () => {
        modal.style.opacity = '0';
        modal.addEventListener('transitionend', function handler() {
            modal.classList.add('hidden');
            modal.removeEventListener('transitionend', handler);
            if (callback) {
                callback();
            }
        }, { once: true });
    };
}


// 화면 전환 함수 (변경 없음)
function transitionScreen(nextScreenId) {
    const currentScreen = document.getElementById(currentScreenId);
    const nextScreen = document.getElementById(nextScreenId);

    if (currentScreen && nextScreen && currentScreenId !== nextScreenId) {
        
        currentScreen.classList.remove('active');
        currentScreen.classList.add('hidden');

        nextScreen.classList.remove('hidden');
        
        setTimeout(() => {
            nextScreen.classList.remove('hidden'); 
            nextScreen.classList.add('active'); 
        }, 50); 
        
        currentScreenId = nextScreenId;
    } 
}


// --- [Screen Transition Functions & Handlers] ---

// 학교 선택 -> 학급 인증 화면 (변경 없음)
function goToNextPage2(schoolName) {
    transitionScreen('grade-selection-screen');
    document.getElementById('selected-school-display').textContent = `학교명: ${schoolName}`;
}

// 학급 인증 -> 역할 선택 화면 (변경 없음)
function goToNextPage4() {
    transitionScreen('role-selection-screen');
}

// 역할 선택(학생) -> 학생 로그인 화면 (변경 없음)
function goToStudentLoginScreen() {
    transitionScreen('student-login-screen');
    if (selectedGradeClass) {
        const grade = parseInt(selectedGradeClass.substring(0, 2), 10);
        const classNum = parseInt(selectedGradeClass.substring(2, 4), 10);
        document.getElementById('selected-class-display-student').textContent = `${grade}학년 ${classNum}반`;
    }
    document.getElementById('attendance-number-input').value = '';
    document.getElementById('student-pin-input').value = '';
}

// 역할 선택(선생님) -> 선생님 메인 화면 (변경 없음)
function goToTeacherMain() {
    const grade = parseInt(selectedGradeClass.substring(0, 2), 10);
    const classNum = parseInt(selectedGradeClass.substring(2, 4), 10);
    document.getElementById('current-teacher-class').textContent = `${grade}학년 ${classNum}반`;
    
    transitionScreen('teacher-main-screen');
}

// 학생 로그인 성공 -> 학생 메인 화면 (변경 없음)
function goToStudentMain(studentName) {
    const grade = parseInt(selectedGradeClass.substring(0, 2), 10);
    const classNum = parseInt(selectedGradeClass.substring(2, 4), 10);
    
    // 환영 메시지 업데이트
    document.getElementById('student-main-class-display').textContent = 
        `반갑습니다, ${grade}학년 ${classNum}반 ${studentName}님!`;
    
    // 실제 화면 전환
    transitionScreen('student-main-screen');

    // TODO: 학생 메인 화면에 공지/숙제 데이터 로드 로직 추가 필요
}

// 학생 로그인 처리 (변경 없음)
function handleStudentLogin(e) {
    createRipple(e);

    const attendanceNum = document.getElementById('attendance-number-input').value.trim();
    const pin = document.getElementById('student-pin-input').value.trim();
    
    if (!attendanceNum || !pin) {
        showModal('출석번호와 PIN 번호를 모두 입력해야 합니다.');
        return;
    }
    
    if (!selectedGradeClass) {
        showModal('학급 정보가 유효하지 않습니다. 처음 화면으로 돌아가 다시 시도해 주세요.', () => transitionScreen('school-selection-screen'));
        return;
    }

    const classCode = selectedGradeClass;
    const studentsInClass = allStudents.students ? allStudents.students[classCode] : null;

    if (!studentsInClass) {
        showModal('해당 학급의 학생 정보가 없습니다. 관리자에게 문의하세요.');
        return;
    }
    
    // 학생 인증 로직
    const foundStudent = studentsInClass.find(student => 
        student.attendanceNumber === parseInt(attendanceNum, 10) && student.pin === pin
    );
    
    if (foundStudent) {
        showModal(`✅ 안녕하세요, ${foundStudent.name} 학생! CLNO를 시작합니다!`, () => {
            document.getElementById('attendance-number-input').value = '';
            document.getElementById('student-pin-input').value = '';
            goToStudentMain(foundStudent.name); 
        });
    } else {
        showModal('출석번호 또는 개인 PIN 번호가 일치하지 않습니다. 다시 확인해 주세요!');
        document.getElementById('student-pin-input').value = ''; 
    }
}


// --- [Initialization and Event Listeners] ---

document.addEventListener('DOMContentLoaded', async () => {
    const splashScreen = document.getElementById('splash-screen');
    const appContainer = document.getElementById('app-container');
    const schoolList = document.getElementById('school-list');
    const roleSelectionScreen = document.getElementById('role-selection-screen');
    
    // 1. 데이터 로드
    let allSchools = await fetchSchools();
    validPasswords = await fetchPasswords(); 
    allStudents = await fetchStudents(); 
    loadDataFromStorage(); 
    
    renderSchoolList(allSchools); 

    // 2. 스플래시 화면 제어 및 첫 화면 활성화 (변경 없음)
    setTimeout(() => {
        splashScreen.style.opacity = '0'; 
        
        setTimeout(() => {
            splashScreen.classList.add('hidden'); 
            appContainer.classList.remove('hidden'); 
            
            const firstScreen = document.getElementById('school-selection-screen');
            firstScreen.classList.remove('hidden'); 
            firstScreen.classList.add('active'); 
            currentScreenId = 'school-selection-screen'; 
            
        }, 500); 
        
    }, 2000); 
    
    // 3. 학교 검색 기능 (변경 없음)
    document.getElementById('search-input')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filteredSchools = allSchools.filter(school => 
            school.name.toLowerCase().includes(query)
        );
        renderSchoolList(filteredSchools);
    });

    // 4. 학교 선택 이벤트 처리 ([페이지1] -> [페이지2]) (변경 없음)
    schoolList?.addEventListener('click', (e) => {
        const button = e.target.closest('.select-button');
        if (button) {
            createRipple(e); 
            const schoolItem = button.closest('.school-item');
            const schoolName = schoolItem.querySelector('span').textContent;
            goToNextPage2(schoolName); 
        }
    });

    // 5. [페이지2] -> [페이지4] 전환 로직 (🔑 비밀번호 검사 로직) (변경 없음)
    document.getElementById('next-to-role-select')?.addEventListener('click', (e) => {
        createRipple(e); 
        
        const grade = document.getElementById('grade-select').value;
        const classNum = document.getElementById('class-input').value;
        const password = document.getElementById('password-input').value; 
        
        if (!grade || !classNum || !password) {
            showModal('학년, 학급, 비밀번호를 모두 입력하셔야 다음 단계로 이동하실 수 있습니다.');
            return;
        }

        const formattedGrade = grade.padStart(2, '0');
        const formattedClass = classNum.padStart(2, '0');
        const requiredClassCode = `${formattedGrade}${formattedClass}`; 

        const passwordsData = validPasswords.passwords;
        
        if (passwordsData && passwordsData[requiredClassCode] === true) {
            
            if (password === requiredClassCode) { 
                selectedGradeClass = requiredClassCode; 
                goToNextPage4(); 
            } else {
                 showModal('학급 비밀번호가 일치하지 않습니다. 다시 확인해 주세요!');
            }
        } else {
            showModal('등록되지 않은 학급 정보입니다. 학교/학년/반을 다시 확인해 주세요!');
            document.getElementById('password-input').value = ''; 
        }
    });

    // 6. [페이지4] 역할 선택 이벤트 처리 (변경 없음)
    roleSelectionScreen?.addEventListener('click', (e) => {
        const button = e.target.closest('.role-button');
        if (button) {
            createRipple(e); 
            const role = button.dataset.role;

            if (role === 'student') {
                goToStudentLoginScreen(); 
            } else if (role === 'teacher') {
                goToTeacherMain(); 
            }
        }
    });
    
    // 7. 학생 로그인 제출 버튼 이벤트 처리 (변경 없음)
    document.getElementById('student-login-submit-btn')?.addEventListener('click', handleStudentLogin);
    
    
    // 8. [선생님 메인] 버튼 이벤트 처리 (변경 없음)
    document.getElementById('upload-notice-btn')?.addEventListener('click', (e) => {
        createRipple(e); transitionScreen('notice-upload-screen');
    });

    document.getElementById('upload-homework-btn')?.addEventListener('click', (e) => {
        createRipple(e); transitionScreen('homework-upload-screen');
    });
    
    document.getElementById('manage-password-btn')?.addEventListener('click', (e) => {
        createRipple(e); showModal('🔑 비밀번호 관리 화면으로 이동합니다. (다음 페이지 구현 예정)');
    });
    
    
    // 9. [공지 등록 화면] 이벤트 처리 (변경 없음)
    document.getElementById('submit-notice-btn')?.addEventListener('click', (e) => {
        createRipple(e);
        const title = document.getElementById('notice-title-input').value;
        const content = document.getElementById('notice-content-textarea').value;
        
        if (title.trim() === '' || content.trim() === '') {
            showModal('제목과 내용을 모두 입력해 주십시오.');
            return;
        }

        const newNotice = { 
            id: Date.now(),
            title: title, 
            content: content, 
            date: new Date().toLocaleDateString('ko-KR')
        };

        if (!allNotices[selectedGradeClass]) {
            allNotices[selectedGradeClass] = [];
        }
        allNotices[selectedGradeClass].unshift(newNotice); 
        
        saveDataToStorage(); 

        showModal(`✅ 공지가 등록되었습니다.\n[제목] ${title}\n[내용] ${content.substring(0, 15)}...`, () => {
            document.getElementById('notice-title-input').value = '';
            document.getElementById('notice-content-textarea').value = '';
            goToTeacherMain();
        });
    });

    document.getElementById('cancel-notice-btn')?.addEventListener('click', (e) => {
        createRipple(e); goToTeacherMain();
    });


    // 10. [숙제 등록 화면] 이벤트 처리 (변경 없음)
    document.getElementById('submit-homework-btn')?.addEventListener('click', (e) => {
        createRipple(e);
        const title = document.getElementById('homework-title-input').value;
        const dueDate = document.getElementById('homework-due-date-input').value;

        if (title.trim() === '' || dueDate.trim() === '') {
            showModal('숙제 제목과 제출 기한을 모두 입력해 주십시오.');
            return;
        }
        
        const newHomework = {
            id: Date.now(),
            title: title,
            dueDate: dueDate,
            content: document.getElementById('homework-content-textarea').value,
            status: 'pending' 
        };
        
        if (!allHomeworks[selectedGradeClass]) {
            allHomeworks[selectedGradeClass] = [];
        }
        allHomeworks[selectedGradeClass].unshift(newHomework); 
        
        saveDataToStorage(); 

        showModal(`✅ 숙제가 등록되었습니다.\n[숙제] ${title}\n[기한] ${dueDate}`, () => {
            document.getElementById('homework-title-input').value = '';
            document.getElementById('homework-due-date-input').value = '';
            document.getElementById('homework-content-textarea').value = '';
            goToTeacherMain();
        });
    });

    document.getElementById('cancel-homework-btn')?.addEventListener('click', (e) => {
        createRipple(e); goToTeacherMain();
    });

});