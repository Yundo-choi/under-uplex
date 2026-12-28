/**
 * 언더유플렉스 DJ 부스 예약 취소 폼 (예약 폼과 같은 프로젝트에 추가)
 *
 * 1) 예약 폼을 만든 script.google.com 프로젝트를 열어요.
 * 2) 왼쪽 "파일" 옆 + 버튼 → "스크립트"를 눌러 새 파일을 만들고, 이름을 cancel 로 정해요.
 * 3) 새 파일 안의 기존 코드를 지우고 이 코드를 붙여 넣은 뒤 저장해요.
 * 4) 위쪽 함수 목록에서 setupCancel 을 고르고 "실행"을 눌러요. 권한을 묻는 창이 뜨면 허용해요.
 * 5) 실행 로그에 나오는 취소 폼 주소를 알려 주세요.
 *
 * 신청자가 날짜·시간과 연락처를 넣으면, 응답 시트에서 같은 예약을 찾아 상태를 "취소"로 바꾸고
 * 그 시간을 예약 폼에 다시 열어요. 연락처가 맞지 않으면 아무것도 바뀌지 않아요.
 * 처리 결과는 응답 시트의 상태 칸(메모에 취소 시각)과 취소 폼의 응답 탭에서 볼 수 있어요.
 */

const CANCEL_TITLE = '언더유플렉스 DJ 부스 예약 취소';
const CANCEL_PHONE = '연락처';

function setupCancel() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FORM_ID')) {
    Logger.log('예약 폼이 아직 없어요. setup 을 먼저 실행해 주세요.');
    return;
  }
  if (props.getProperty('CANCEL_FORM_ID')) {
    const old = FormApp.openById(props.getProperty('CANCEL_FORM_ID'));
    Logger.log('이미 만들어 둔 취소 폼이 있어요: ' + old.getPublishedUrl());
    return;
  }

  const cf = FormApp.create(CANCEL_TITLE);
  cf.setDescription('예약 시 입력한 날짜·시간과 연락처로 취소\n연락처는 본인 확인용');
  cf.setConfirmationMessage('취소 요청 접수 완료. 예약 정보와 일치하면 해당 시간이 다시 열립니다.');
  cf.setCollectEmail(false);
  cf.setAllowResponseEdits(false);
  cf.setShowLinkToRespondAgain(false);
  cf.addListItem().setTitle(SLOT_TITLE).setChoiceValues(futureSlotLabels_()).setRequired(true);
  cf.addTextItem().setTitle(CANCEL_PHONE).setHelpText('예약 시 입력한 번호, 숫자만 입력').setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .setHelpText('010으로 시작하는 숫자만 입력')
      .requireTextMatchesPattern('^01[0-9]{8,9}$').build());
  try { if (typeof cf.setPublished === 'function') cf.setPublished(true); } catch (err) { Logger.log('게시 설정 건너뜀: ' + err); }

  props.setProperty('CANCEL_FORM_ID', cf.getId());
  ScriptApp.newTrigger('onCancelSubmit').forForm(cf).onFormSubmit().create();
  ScriptApp.newTrigger('refreshCancelSlots').timeBased().everyHours(1).create();

  let url = cf.getPublishedUrl();
  try { url = cf.shortenFormUrl(url); } catch (err) {}

  // 예약 폼 확인 메시지에 취소 주소 한 줄 추가
  const { form } = handles();
  const base = String(form.getConfirmationMessage() || '예약이 완료되었습니다.')
    .split('\n').filter(l => l.indexOf('예약 취소:') !== 0).join('\n');
  form.setConfirmationMessage(base + '\n예약 취소: ' + url);

  Logger.log('취소 폼 (공유용): ' + url);
}

function futureSlotLabels_() {
  const now = new Date();
  return allSlots().filter(s => s.start > now).map(s => s.label);
}

function refreshCancelSlots() {
  const id = PropertiesService.getScriptProperties().getProperty('CANCEL_FORM_ID');
  if (!id) return;
  const cf = FormApp.openById(id);
  const labels = futureSlotLabels_();
  const item = cf.getItems(FormApp.ItemType.LIST).find(i => i.getTitle() === SLOT_TITLE).asListItem();
  if (labels.length) {
    item.setChoiceValues(labels);
    cf.setAcceptingResponses(true);
  } else {
    cf.setCustomClosedFormMessage('운영 종료');
    cf.setAcceptingResponses(false);
  }
}

function digits_(v) {
  return String(v == null ? '' : v).replace(/\D/g, '').replace(/^0+/, '');
}

function onCancelSubmit(e) {
  let label = '', phone = '';
  try {
    e.response.getItemResponses().forEach(r => {
      const t = r.getItem().getTitle();
      if (t === SLOT_TITLE) label = String(r.getResponse());
      if (t === CANCEL_PHONE) phone = digits_(r.getResponse());
    });
  } catch (err) {}
  if (!label || !phone) return;

  let matched = false;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { sheet } = handles();
    const data = sheet.getDataRange().getValues();
    const head = data.length ? data[0].map(String) : [];
    const slotCol = head.indexOf(SLOT_TITLE);
    const phoneCol = head.indexOf(CANCEL_PHONE);
    let statusCol = head.indexOf(STATUS_HEADER);
    if (slotCol < 0 || phoneCol < 0) return;
    if (statusCol < 0) {
      statusCol = head.length;
      sheet.getRange(1, statusCol + 1).setValue(STATUS_HEADER).setFontWeight('bold');
    }
    for (let r = 1; r < data.length; r++) {
      const st = statusCol < data[r].length ? String(data[r][statusCol]).trim() : '';
      if (st === '취소') continue;
      if (String(data[r][slotCol]) !== label) continue;
      if (digits_(data[r][phoneCol]) !== phone) continue;
      const cell = sheet.getRange(r + 1, statusCol + 1);
      cell.setValue('취소');
      cell.setNote('신청자 직접 취소 ' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'M/d HH:mm'));
      matched = true;
      break;
    }
  } finally {
    lock.releaseLock();
  }
  if (matched) refreshSlots();
}
