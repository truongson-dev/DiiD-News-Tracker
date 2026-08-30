const fs = require('fs');
let code = fs.readFileSync('c:/Users/MY PC/Downloads/01_TaiLieu_VanBan/DiiD/server/public/i18n.js', 'utf8');

// Add to VI block (before footerText VI)
code = code.replace(
  'footerText: "&copy; 2026 - Tạo bởi',
  'aiBehaviorTitle: "AI NHẬN XÉT HÀNH VI ĐỌC",\n    focusScoreTitle: "ĐIỂM TẬP TRUNG",\n    footerText: "&copy; 2026 - Tạo bởi'
);

// Add to EN block (before footerText EN)
code = code.replace(
  'footerText: "&copy; 2026 - Created by',
  'aiBehaviorTitle: "AI READING BEHAVIOR ANALYSIS",\n    focusScoreTitle: "FOCUS SCORE",\n    footerText: "&copy; 2026 - Created by'
);

fs.writeFileSync('c:/Users/MY PC/Downloads/01_TaiLieu_VanBan/DiiD/server/public/i18n.js', code);
console.log('Done!');
