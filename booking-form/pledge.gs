/**
 * 언더유플렉스 DJ 공연 서약을 예약 폼에 넣기 (예약 폼과 같은 프로젝트에 추가)
 *
 * 실행 순서 (아직 안 한 것만, 이 순서대로)
 *   1) 문구 정리(cleanText)
 *   2) 취소 폼(setupCancel)
 *   3) 이 파일
 *
 * 1) 예약 폼을 만든 script.google.com 프로젝트를 열어요.
 * 2) 왼쪽 "파일" 옆 + 버튼 → "스크립트"를 눌러 새 파일을 만들고, 이름을 pledge 로 정해요.
 * 3) 새 파일 안의 기존 코드를 지우고 이 코드를 붙여 넣은 뒤 저장해요.
 * 4) 위쪽 함수 목록에서 둘 중 하나를 골라 "실행"을 눌러요. 한 번만 실행하면 돼요.
 *      addPledgeAllOnline  : 서약 전부를 폼 동의로 받기 (현장 서명 없음)
 *      addPledgeKeepSign   : 폼 동의 + 장비 파손 조항만 현장에서 서명
 *
 * 폼에 생기는 것: 서약 본문, 서약 동의(필수), 사진·영상 활용 동의(선택),
 * 나이 확인 선택지 변경(만 19세 이상 / 만 14~18세 보호자 동의).
 */

const PLEDGE_HEADER = 'DJ 공연 서약';
const PLEDGE_AGREE = '서약 동의';
const PHOTO_TITLE = '사진·영상 활용 동의 (선택)';

const PLEDGE_TEXT = [
  '본인은 현대백화점 신촌점 U-PLEX 지하 2층 DJ 부스(언더유플렉스) 공연에 참여하면서 아래 내용을 읽고 이해했으며, 이를 지킬 것을 서약합니다.',
  '',
  'Ⅰ. 장비 사용 및 파손 책임',
  '부스에 비치된 DJ 장비(컨트롤러, 스피커 등)는 주최 측 장비로, 사용 방법에 맞게 신중히 다루겠습니다.',
  '본인의 고의 또는 과실로 장비가 파손된 경우 실제 수리비를 부담합니다. 수리가 불가능하면 파손 당시 장비 가치 범위에서 부담합니다.',
  '통상적인 사용에 따른 마모와 장비 자체의 결함은 제외합니다. 개인 장비를 연결하다 생긴 파손도 같은 기준을 따릅니다.',
  '',
  'Ⅱ. 공연 시간 및 질서',
  '공연 10분 전까지 도착하고, 예약한 시간을 지키겠습니다. 늦게 도착하면 남은 시간만 공연합니다.',
  '참여가 어려우면 미리 예약을 취소하겠습니다. 연락 없이 불참하면 이후 예약이 제한될 수 있습니다.',
  '',
  'Ⅲ. 선곡 기준',
  '선정적·음란한 가사, 욕설, 특정인이나 집단을 비하·혐오하는 내용이 담긴 곡은 틀지 않겠습니다.',
  '백화점은 어린이와 가족 고객이 함께 있는 공간임을 이해합니다. 위반 시 운영 스태프가 즉시 공연을 중단할 수 있으며, 이후 참여가 제한될 수 있습니다.',
  '불법으로 내려받은 음원은 사용하지 않겠습니다.',
  '',
  'Ⅳ. 안전 및 운영 협조',
  '음량, 동선, 안전에 관한 운영 스태프의 안내를 따르겠습니다. 주최 측은 안전이나 매장 운영에 문제가 있으면 공연을 조정하거나 중단할 수 있습니다.',
  '본인의 고의 또는 과실로 생긴 사고와 손해는 본인이 책임집니다. 단, 주최 측의 고의 또는 과실로 생긴 손해는 그러하지 않습니다.',
  '',
  '[공연 유의사항]',
  '1. 백화점 내 흡연(전자담배 포함)과 사전 협의 없는 음주는 할 수 없습니다.',
  '2. 고성, 욕설 등 고객과 매장 관계자에게 불쾌감을 주는 행동을 하지 않습니다.',
  '3. 개인 물품과 개인 장비는 본인이 관리합니다. 주최 측의 고의 또는 과실이 없는 한 분실·도난·고장은 본인 책임입니다.',
  '4. 무단 이탈, 공연 시간 미준수, 서약 위반 시 이후 참여가 제한될 수 있습니다.',
].join('\n');

const SIGN_NOTE = '\n\n※ Ⅰ항(장비 파손 책임)은 공연 당일 현장에서 서명으로 한 번 더 확인합니다.';

const PHOTO_TEXT = [
  '- 항목: 공연 중 촬영한 사진·영상(얼굴 등 모습이 담길 수 있음), DJ 활동명',
  '- 목적: 현대백화점 신촌점과 언더유플렉스 온·오프라인 홍보(SNS, 매장 게시물 등)',
  '- 기간: 게시일로부터 2년. 철회 요청 시 온라인 게시물은 지체 없이 내림 (이미 배포된 인쇄물은 회수가 어려울 수 있음)',
  '- 철회: 현장 운영 스태프에게 요청',
  '- 동의하지 않아도 예약과 공연에 제한 없음. 동의하지 않으면 얼굴이 드러나지 않게 촬영하거나 촬영하지 않음',
].join('\n');

function addPledgeAllOnline() { addPledge_(false); }
function addPledgeKeepSign() { addPledge_(true); }

function addPledge_(keepSign) {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FORM_ID')) {
    Logger.log('예약 폼이 아직 없어요. setup 을 먼저 실행해 주세요.');
    return;
  }
  const { form } = handles();
  if (form.getItems().some(i => i.getTitle() === PLEDGE_HEADER)) {
    Logger.log('서약 칸이 이미 들어가 있어요. 다시 실행하지 않아도 돼요.');
    return;
  }

  // 개인정보 동의 칸 바로 앞에 넣기 (없으면 맨 끝)
  const items = form.getItems();
  const privacy = items.find(i => i.getTitle().indexOf('개인정보') === 0);
  let at = privacy ? privacy.getIndex() : items.length;

  const header = form.addSectionHeaderItem().setTitle(PLEDGE_HEADER)
    .setHelpText(PLEDGE_TEXT + (keepSign ? SIGN_NOTE : ''));
  const agree = form.addCheckboxItem().setTitle(PLEDGE_AGREE)
    .setChoiceValues(['위 서약 내용을 모두 읽었으며 동의합니다']).setRequired(true);
  const photo = form.addMultipleChoiceItem().setTitle(PHOTO_TITLE).setHelpText(PHOTO_TEXT)
    .setChoiceValues(['동의함', '동의하지 않음']).setRequired(true);
  [header, agree, photo].forEach(it => form.moveItem(it.getIndex(), at++));

  // 나이 확인: 만 19세 미만은 보호자 동의
  const age = form.getItems(FormApp.ItemType.CHECKBOX).find(i => i.getTitle() === '나이 확인');
  if (age) {
    age.asCheckboxItem()
      .setHelpText('만 19세 미만은 보호자 동의를 받은 뒤 신청')
      .setChoiceValues(['만 19세 이상', '만 14~18세, 보호자 동의 받음'])
      .setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(1).build());
  }

  // 확인 메시지 (취소 폼이 있으면 주소 유지)
  let msg = '예약이 완료되었습니다. 공연 10분 전까지 도착해 주세요.';
  if (keepSign) msg += '\n장비 파손 책임 확인서는 현장에서 서명합니다.';
  const cid = props.getProperty('CANCEL_FORM_ID');
  if (cid) {
    let url = FormApp.openById(cid).getPublishedUrl();
    try { url = FormApp.openById(cid).shortenFormUrl(url); } catch (err) {}
    msg += '\n예약 취소: ' + url;
  }
  form.setConfirmationMessage(msg);

  props.setProperty('PLEDGE_MODE', keepSign ? 'keepSign' : 'allOnline');
  Logger.log('서약 칸을 넣었어요. 방식: ' + (keepSign ? '폼 동의 + 파손 조항 현장 서명' : '전부 폼 동의'));
}
