// assets/js/app.js

// 🔑 현재 활성화된 화면 ID를 저장하는 변수
let currentScreenId = 'splash-screen'; 
let validPasswords = {}; 
let allStudents = {}; 
let selectedGradeClass = null; 

// --- [Utility Functions: 데이터 파일 경로 수정] ---

// schools.json 파일을 불러와서 학교 데이터를 가져오는 함수
async function fetchSchools() {
    try {
        // 경로 수정: ../schools.json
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
        // 경로 수정: ../passwords.json
        const response = await fetch('../passwords.json'); 
        if (!response.ok) {
            console.error("비밀번호 데이터 로드 실패!");
            throw new Error(`비밀번호 데이터 로드 실패! HTTP status: ${response.status}.`);
        }
        const data = await response.json();
        return data.passwords || {}; 
    } catch (error) {
        console.error("비밀번호 데이터를 불러오는 데 실패했습니다:", error);
        return {};
    }
}

// 학생 데이터를 불러오는 함수
async function fetchStudents() {
    try {
        // 경로 수정: ../students.json
        const response = await fetch('../students.json'); 
        if (!response.ok) {
            console.error("학생 데이터 로드 실패!");
            throw new Error(`학생 데이터 로드 실패! HTTP status: ${response.status}.`);
        }
        const data = await response.json();
        return data.students || {}; 
    } catch (error) {
        console.error("학생 데이터를 불러오는 데 실패했습니다:", error);
        return {};
    }
}

// 학교 목록 렌더링 함수 (기존 코드와 동일)
function renderSchoolList(schools) {
    const schoolList = document.getElementById('school-list');
    schoolList.innerHTML = ''; 
    
    if (schools.length === 0) {
        schoolList.innerHTML = '<li style="text-align: center; padding: 20px;">검색 결과가 없습니다.</li>';
        return;
    }
    
    // 예시 데이터 하나만 렌더링 (디자인 확인용)
    const school = schools[0];
    const listItem = document.createElement('li');
    listItem.className = 'school-item';
    listItem.dataset.id = school.id;
    
    listItem.innerHTML = `
        <span>${school.name}</span>
        <button class="select-button" data-id="${school.id}">선택</button>
    `;
    schoolList.appendChild(listItem);
}

// 물결 효과 함수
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

// 모달 함수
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


// 화면 전환 함수
function transitionScreen(nextScreenId) {
    const currentScreen = document.getElementById(currentScreenId);
    const nextScreen = document.getElementById(nextScreenId);

    if (currentScreen && nextScreen && currentScreenId !== nextScreenId) {
        
        // 현재 화면 숨김 시작 (왼쪽으로 퇴장)
        currentScreen.classList.remove('active');
        currentScreen.classList.add('hidden');

        // 다음 화면 표시 준비
        nextScreen.classList.remove('hidden');
        
        // 다음 화면 활성화 (오른쪽에서 등장)
        setTimeout(() => {
            nextScreen.classList.remove('hidden'); // hidden을 잠시 풀고 active를 적용 (CSS 애니메이션 효과를 위해)
            nextScreen.classList.add('active'); 
        }, 50); 
        
        currentScreenId = nextScreenId;
    } 
}


// --- [Screen Transition Functions & Handlers] ---
function goToNextPage2(schoolName) {
    transitionScreen('grade-selection-screen');
    document.getElementById('selected-school-display').textContent = `학교명: ${schoolName}`;
}

function goToNextPage4() {
    transitionScreen('role-selection-screen');
}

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

function goToTeacherMain() {
    const grade = parseInt(selectedGradeClass.substring(0, 2), 10);
    const classNum = parseInt(selectedGradeClass.substring(2, 4), 10);
    document.getElementById('current-teacher-class').textContent = `${grade}학년 ${classNum}반`;
    
    transitionScreen('teacher-main-screen');
}

function goToStudentMain(studentName) {
    showModal(`🎉 ${studentName} 학생, 환영합니다! 학생 메인 화면으로 이동합니다. (TODO: student-main-screen)`);
}

function handleStudentLogin(e) {
    createRipple(e);

    const attendanceNum = document.getElementById('attendance-number-input').value.trim();
    const pin = document.getElementById('student-pin-input').value.trim();
    // ... (인증 로직은 기존과 동일)
    
    if (!attendanceNum || !pin) {
        showModal('출석번호와 PIN 번호를 모두 입력해야 합니다.');
        return;
    }
    
    if (!selectedGradeClass) {
         showModal('학급 정보가 유효하지 않습니다. 처음 화면으로 돌아가 다시 시도해 주세요.', () => transitionScreen('school-selection-screen'));
         return;
    }

    const classCode = selectedGradeClass;
    const studentsInClass = allStudents[classCode];
    
    // ... (인증 성공/실패 모달 호출)
    const foundStudent = studentsInClass?.find(student => 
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
    renderSchoolList(allSchools); 

    // 2. 스플래시 화면 제어 및 첫 화면 활성화 (✅ 문제 해결 로직!)
    setTimeout(() => {
        // 1. opacity 애니메이션 시작
        splashScreen.style.opacity = '0'; 
        
        // 2. CSS 트랜지션 시간(0.4s)보다 길게 설정하여 확실히 끝난 후 화면 전환
        setTimeout(() => {
            // 스플래시 화면 숨김
            splashScreen.classList.add('hidden'); 
            
            // 앱 컨테이너 표시
            appContainer.classList.remove('hidden'); 
            
            // 첫 번째 화면 활성화 
            const firstScreen = document.getElementById('school-selection-screen');
            firstScreen.classList.remove('hidden'); 
            firstScreen.classList.add('active'); 
            currentScreenId = 'school-selection-screen'; 
            
        }, 500); // 0.5초 후 실행
        
    }, 2000); // 2초간 로고를 보여준 후 전환 시작
    
    // 3. 학교 검색 기능 (기존 코드와 동일)
    document.getElementById('search-input')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filteredSchools = allSchools.filter(school => 
            school.name.toLowerCase().includes(query)
        );
        renderSchoolList(filteredSchools);
    });

    // 4. 학교 선택 이벤트 처리 ([페이지1] -> [페이지2])
    schoolList?.addEventListener('click', (e) => {
        const button = e.target.closest('.select-button');
        if (button) {
            createRipple(e); 
            const schoolItem = button.closest('.school-item');
            const schoolName = schoolItem.querySelector('span').textContent;
            goToNextPage2(schoolName); 
        }
    });

    // 5. [페이지2] -> [페이지4] 전환 로직 (🔑 비밀번호 검사 로직)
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
        const requiredPassword = `${formattedGrade}${formattedClass}`;

        if (password === requiredPassword && validPasswords[requiredPassword]) {
            selectedGradeClass = requiredPassword; 
            goToNextPage4(); 
        } else {
            showModal('비밀번호가 일치하지 않거나, 등록되지 않은 학급 정보입니다. 다시 확인해 주세요!');
            document.getElementById('password-input').value = ''; 
        }
    });

    // 6. [페이지4] 역할 선택 이벤트 처리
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
    
    // 7. 학생 로그인 제출 버튼 이벤트 처리
    document.getElementById('student-login-submit-btn')?.addEventListener('click', handleStudentLogin);
    
    
    // 8. [선생님 메인] 버튼 이벤트 처리 (각 기능별 화면 전환)
    document.getElementById('upload-notice-btn')?.addEventListener('click', (e) => {
        createRipple(e); transitionScreen('notice-upload-screen');
    });

    document.getElementById('upload-homework-btn')?.addEventListener('click', (e) => {
        createRipple(e); transitionScreen('homework-upload-screen');
    });

    document.getElementById('attach-private-task-btn')?.addEventListener('click', (e) => {
        createRipple(e); transitionScreen('private-task-screen');
    });

    document.getElementById('manage-password-btn')?.addEventListener('click', (e) => {
        createRipple(e); showModal('🔑 비밀번호 관리 화면으로 이동합니다. (다음 페이지 구현 예정)');
    });
    
    
    // 9. [공지 등록 화면] 이벤트 처리
    document.getElementById('submit-notice-btn')?.addEventListener('click', (e) => {
        createRipple(e);
        const title = document.getElementById('notice-title-input').value;
        const content = document.getElementById('notice-content-textarea').value;
        
        if (title.trim() === '' || content.trim() === '') {
            showModal('제목과 내용을 모두 입력해 주십시오.');
            return;
        }

        showModal(`✅ 공지가 등록되었습니다.\n[제목] ${title}\n[내용] ${content.substring(0, 15)}...`, () => {
            document.getElementById('notice-title-input').value = '';
            document.getElementById('notice-content-textarea').value = '';
            goToTeacherMain();
        });
    });

    document.getElementById('cancel-notice-btn')?.addEventListener('click', (e) => {
        createRipple(e); goToTeacherMain();
    });


    // 10. [숙제 등록 화면] 이벤트 처리
    document.getElementById('submit-homework-btn')?.addEventListener('click', (e) => {
        createRipple(e);
        const title = document.getElementById('homework-title-input').value;
        const dueDate = document.getElementById('homework-due-date-input').value;

        if (title.trim() === '' || dueDate.trim() === '') {
            showModal('숙제 제목과 제출 기한을 모두 입력해 주십시오.');
            return;
        }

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
    
    
    // 11. [개인 과제 첨부 화면] 이벤트 처리
    document.getElementById('submit-private-task-btn')?.addEventListener('click', (e) => {
        createRipple(e);
        const student = document.getElementById('student-name-input').value;
        const title = document.getElementById('private-task-title-input').value;
        const file = document.getElementById('file-upload-input').files[0];

        if (student.trim() === '' || title.trim() === '' || !file) {
            showModal('대상 학생, 과제 제목, 파일을 모두 선택해 주십시오.');
            return;
        }

        showModal(`✅ 개인 과제가 ${student} 학생에게 전송되었습니다.\n[과제] ${title}\n[첨부파일] ${file.name}`, () => {
            document.getElementById('student-name-input').value = '';
            document.getElementById('private-task-title-input').value = '';
            document.getElementById('file-upload-input').value = '';
            goToTeacherMain();
        });
    });

    document.getElementById('cancel-private-task-btn')?.addEventListener('click', (e) => {
        createRipple(e); goToTeacherMain();
    });

});