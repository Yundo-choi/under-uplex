/**
 * 언더유플렉스 DJ 부스 예약 폼 만들기
 *
 * 1) script.google.com 에서 "새 프로젝트"를 만들고, 원래 있던 코드를 지운 뒤 이 코드를 붙여 넣고 저장해요.
 * 2) 위쪽 함수 목록에서 setup 을 고르고 "실행"을 눌러요. 권한을 묻는 창이 뜨면 허용해요.
 * 3) 끝나면 내 드라이브에 예약 폼과 응답 시트가 생겨요.
 *
 * 한 번 예약된 시간은 폼 목록에서 바로 빠지고, 지난 시간도 한 시간마다 정리돼요.
 * 응답 시트 맨 오른쪽 "상태" 칸에 "취소"라고 적으면 그 시간이 다시 열려요.
 */

const CONFIG = {
  title: '언더유플렉스 DJ 부스 예약',
  firstFriday: '2027-01-08',   // 첫 운영일 (금요일)
  weeks: 10,                   // 몇 주치를 열지 (10주 = 1/8 ~ 3/12)
  slots: [['17:30', '18:30'], ['18:30', '19:30'], ['19:30', '20:30']],
};

const SLOT_TITLE = '날짜와 시간';
const STATUS_HEADER = '상태 (취소하면 "취소" 입력)';
const PRIVACY = [
  '1. 수집 항목: 이름, DJ 활동명, 연락처, 소속, 인스타그램 계정',
  '2. 수집·이용 목적: DJ 부스 예약 확인과 일정 안내 연락',
  '3. 보유·이용 기간: DJ 부스 운영 종료 후 지체 없이 파기',
  '4. 동의를 거부할 수 있으며, 거부하시면 예약 신청이 어려워요.',
].join('\n');

function allSlots() {
  const out = [];
  const base = new Date(CONFIG.firstFriday + 'T12:00:00+09:00');
  for (let w = 0; w < CONFIG.weeks; w++) {
    const day = new Date(base.getTime() + w * 7 * 86400000);
    const ymd = Utilities.formatDate(day, 'Asia/Seoul', 'yyyy-MM-dd');
    const md = Utilities.formatDate(day, 'Asia/Seoul', 'M/d');
    CONFIG.slots.forEach(([s, e]) => {
      out.push({ label: md + ' (금) ' + s + '–' + e, start: new Date(ymd + 'T' + s + ':00+09:00') });
    });
  }
  return out;
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID')) {
    const old = FormApp.openById(props.getProperty('FORM_ID'));
    Logger.log('이미 만들어 둔 폼이 있어요: ' + old.getPublishedUrl());
    return;
  }

  const form = FormApp.create(CONFIG.title);
  form.setDescription(
    '매주 금요일 17:30–20:30, 현대백화점 신촌점 U-PLEX 지하 2층 매트블랙 앞 DJ 부스를 한 시간씩 예약해요.\n' +
    '목록에는 아직 비어 있는 시간만 보여요. 먼저 신청한 사람이 그 시간을 써요.\n' +
    '공연 10분 전까지 부스에 도착해 현장에서 장비 사용 서약서를 작성해 주셔야 해요.'
  );
  form.setConfirmationMessage('예약이 접수됐어요. 고른 금요일, 공연 10분 전까지 매트블랙 앞 DJ 부스로 와 주세요. 현장에서 장비 사용 서약서를 작성해 주셔야 해요.');
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);

  form.addListItem().setTitle(SLOT_TITLE).setHelpText('비어 있는 시간만 보여요.')
    .setChoiceValues(allSlots().map(s => s.label)).setRequired(true);
  form.addTextItem().setTitle('이름').setRequired(true);
  form.addTextItem().setTitle('DJ 활동명').setHelpText('없으면 비워 두세요.');
  form.addTextItem().setTitle('연락처').setHelpText('휴대폰 번호, 숫자만 적어 주세요.').setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .setHelpText('010으로 시작하는 숫자만 적어 주세요.')
      .requireTextMatchesPattern('^01[0-9]{8,9}$').build());
  form.addTextItem().setTitle('소속').setHelpText('학교·회사·크루 등, 없으면 "개인"').setRequired(true);
  form.addMultipleChoiceItem().setTitle('함께하는 인원').setChoiceValues(['1명', '2명 (B2B)']).setRequired(true);
  form.addCheckboxItem().setTitle('플레이 장르')
    .setChoiceValues(['하우스', '테크노', '힙합', 'R&B', 'K팝', '디스코·펑크']).showOtherOption(true).setRequired(true);
  form.addTextItem().setTitle('인스타그램 계정').setHelpText('@ 포함, 선택');
  form.addMultipleChoiceItem().setTitle('음원은 어떻게 가져오나요?')
    .setHelpText('부스에 Pioneer DJ XDJ-RX3와 VM-80 스피커가 있어요. 헤드폰(이어폰), USB, 노트북 연결 포트 등은 직접 챙겨 와 주셔야 해요.')
    .setChoiceValues(['USB', '노트북 연결', '아직 모르겠어요']).setRequired(true);
  form.addCheckboxItem().setTitle('나이 확인').setChoiceValues(['만 14세 이상이에요']).setRequired(true);
  form.addCheckboxItem().setTitle('개인정보 수집·이용 동의').setHelpText(PRIVACY)
    .setChoiceValues(['동의합니다']).setRequired(true);
  form.addParagraphTextItem().setTitle('하고 싶은 말');

  const ss = SpreadsheetApp.create(CONFIG.title + ' 응답');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000);
  const sheets = ss.getSheets();
  if (sheets.length > 1) sheets.filter(s => !s.getFormUrl()).forEach(s => ss.deleteSheet(s));

  props.setProperty('FORM_ID', form.getId());
  props.setProperty('SHEET_ID', ss.getId());

  try { if (typeof form.setPublished === 'function') form.setPublished(true); } catch (err) { Logger.log('게시 설정 건너뜀: ' + err); }

  ScriptApp.newTrigger('onSubmit').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('refreshSlots').timeBased().everyHours(1).create();

  refreshSlots();
  Logger.log('예약 폼 (공유용): ' + form.getPublishedUrl());
  Logger.log('응답 시트: ' + ss.getUrl());
}

function handles() {
  const props = PropertiesService.getScriptProperties();
  const form = FormApp.openById(props.getProperty('FORM_ID'));
  const ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  const sheet = ss.getSheets().find(s => s.getFormUrl()) || ss.getSheets()[0];
  return { form, sheet };
}

function onSubmit(e) {
  let label = '';
  try {
    const hit = e.response.getItemResponses().find(r => r.getItem().getTitle() === SLOT_TITLE);
    if (hit) label = String(hit.getResponse());
  } catch (err) {}
  refreshSlots(label);
}

function onSheetEdit() {
  refreshSlots();
}

function refreshSlots(justBooked) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { form, sheet } = handles();
    const data = sheet.getDataRange().getValues();
    const head = data.length ? data[0].map(String) : [];
    const slotCol = head.indexOf(SLOT_TITLE);
    let statusCol = head.indexOf(STATUS_HEADER);
    if (statusCol < 0 && slotCol >= 0) {
      statusCol = head.length;
      sheet.getRange(1, statusCol + 1).setValue(STATUS_HEADER).setFontWeight('bold');
    }

    const booked = new Set();
    for (let r = 1; r < data.length; r++) {
      const label = slotCol >= 0 ? String(data[r][slotCol]) : '';
      if (!label) continue;
      const st = statusCol >= 0 && statusCol < data[r].length ? String(data[r][statusCol]).trim() : '';
      if (st === '취소') continue;
      if (booked.has(label) && !st) {
        sheet.getRange(r + 1, statusCol + 1).setValue('중복 - 연락 필요');
      }
      booked.add(label);
    }
    if (justBooked) booked.add(justBooked);

    const now = new Date();
    const open = allSlots().filter(s => s.start > now && !booked.has(s.label)).map(s => s.label);
    const item = form.getItems(FormApp.ItemType.LIST).find(i => i.getTitle() === SLOT_TITLE).asListItem();
    if (open.length) {
      item.setChoiceValues(open);
      form.setAcceptingResponses(true);
    } else {
      form.setCustomClosedFormMessage('지금은 예약할 수 있는 시간이 없어요.');
      form.setAcceptingResponses(false);
    }
  } finally {
    lock.releaseLock();
  }
}
