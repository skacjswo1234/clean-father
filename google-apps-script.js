function doPost(e) {
  try {
    // 반드시 이 시트 ID여야 함
    var sheetId = '1Az2JPxqr6NjLm37K405KRfy3AIbT_JstwNOrGKK16GY';
    var ss = SpreadsheetApp.openById(sheetId);
    // 탭 이름 '시트1'로 고정
    var sheet = ss.getSheetByName('시트1') || ss.getSheets()[0];

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({
        status: 'error',
        message: '요청 본문이 비어 있습니다.'
      });
    }

    var data = JSON.parse(e.postData.contents);
    var timestamp = new Date();

    // 연락처 앞자리 0 보존
    var phoneText = data.phone || '';
    if (phoneText) {
      phoneText = "'" + phoneText;
    }

    // 헤더가 없으면 추가
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['접수일시', '이름', '연락처', '서비스', '방문희망일', '주소', '문의내용']);
    }

    sheet.appendRow([
      timestamp,
      data.name || '',
      phoneText,
      data.service || '',
      data.date || '',
      data.address || '',
      data.message || ''
    ]);

    // 이메일은 실패해도 시트 저장은 유지
    try {
      MailApp.sendEmail({
        to: 'papaclean6398@gmail.com',
        subject: '[청소하는아빠] 새로운 문의가 접수되었습니다.',
        body:
          '새로운 문의가 접수되었습니다.\n\n' +
          '이름: ' + (data.name || '-') + '\n' +
          '연락처: ' + (data.phone || '-') + '\n' +
          '서비스: ' + (data.service || '-') + '\n' +
          '방문 희망일: ' + (data.date || '-') + '\n' +
          '주소: ' + (data.address || '-') + '\n' +
          '문의 내용:\n' + (data.message || '-')
      });
    } catch (mailError) {
      // 메일 실패는 무시
    }

    return jsonResponse({
      status: 'success',
      message: '문의가 성공적으로 접수되었습니다.',
      spreadsheetId: ss.getId(),
      spreadsheetName: ss.getName(),
      sheetName: sheet.getName(),
      spreadsheetUrl: ss.getUrl()
    });
  } catch (error) {
    return jsonResponse({
      status: 'error',
      message: '오류가 발생했습니다: ' + error.toString()
    });
  }
}

function doGet() {
  try {
    var sheetId = '1Az2JPxqr6NjLm37K405KRfy3AIbT_JstwNOrGKK16GY';
    var ss = SpreadsheetApp.openById(sheetId);
    var sheet = ss.getSheetByName('시트1') || ss.getSheets()[0];
    return jsonResponse({
      status: 'ok',
      spreadsheetId: ss.getId(),
      spreadsheetName: ss.getName(),
      sheetName: sheet.getName(),
      spreadsheetUrl: ss.getUrl(),
      lastRow: sheet.getLastRow()
    });
  } catch (error) {
    return jsonResponse({
      status: 'error',
      message: error.toString()
    });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Apps Script 편집기에서 직접 실행해 시트 연결 확인
function test() {
  var e = {
    postData: {
      contents: JSON.stringify({
        name: '테스트',
        phone: '010-1234-5678',
        service: '입주청소',
        date: '2024-01-01',
        address: '서울시 강남구',
        message: '테스트 메시지'
      })
    }
  };
  var result = doPost(e);
  Logger.log(result.getContent());
}
