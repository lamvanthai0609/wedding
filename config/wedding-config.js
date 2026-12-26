window.THIEP_VIEW = (function freeze(value) {
  if (value && typeof value === "object") { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
})({
  "schema": "thiep-view/v1",
  "template": {
    "id": "dua-nang-ve-dinh",
    "version": "1.0.10"
  },
  "mode": "publish",
  "locale": "vi-VN",
  "modules": {
    "intro": true,
    "invitation": true,
    "families": true,
    "venues": true,
    "schedules": true,
    "gallery": true,
    "loveStory": true,
    "countdown": true,
    "music": true,
    "wishes": true,
    "rsvp": true,
    "gift": true,
    "footer": true
  },
  "weddingDate": "2027-04-04",
  "couple": {
    "groom": {
      "displayName": "Văn Thái",
      "fullName": "LÂM VĂN THÁI",
      "parents": {
        "fatherName": "Lâm Văn Thủy",
        "motherName": "Nguyễn Thị Tơ"
      },
      "hometown": "Nam Định"
    },
    "bride": {
      "displayName": "Ngọc Thúy",
      "fullName": "Nguyễn Ngọc Thúy",
      "parents": {
        "fatherName": "Phạm Văn Chiên",
        "motherName": "Nguyễn Thị Dung"
      },
      "hometown": "Nam Định"
    }
  },
  "sides": {
    "groom": {
      "label": "Nhà trai",
      "startsAt": "2027-04-04T09:00:00+07:00",
      "venue": {
        "name": "Lễ thành hôn",
        "address": "Xóm 18, Vị Khê, Nam Định",
        "mapUrl": "https://maps.google.com/?q=21.0000,105.8000"
      },
      "schedule": [
        {
          "time": "09:00",
          "title": "Đón khách"
        },
        {
          "time": "09:30",
          "title": "Lễ ăn hỏi"
        },
        {
          "time": "10:00",
          "title": "Lễ gia tiên"
        },
        {
          "time": "10:30",
          "title": "Chụp ảnh lưu niệm"
        },
        {
          "time": "11:00",
          "title": "Tiệc thân mật"
        }
      ],
      "reception": {
        "startsAt": "2027-10-24T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Chín năm Đinh Mùi",
        "venue": {
          "name": "Trung tâm tiệc cưới Ánh Dương",
          "address": "Số 12 phố Minh Họa, Thanh Xuân, Hà Nội",
          "mapUrl": "https://maps.google.com/?q=21.0000,105.8000"
        }
      }
    },
    "bride": {
      "label": "Nhà gái",
      "startsAt": "2027-10-24T11:00:00+07:00",
      "venue": {
        "name": "Lễ vu quy",
        "address": "Số 88 phố Minh Họa, Ngô Quyền, Hải Phòng",
        "mapUrl": "https://maps.google.com/?q=20.8600,106.6800"
      },
      "schedule": [
        {
          "time": "11:00",
          "title": "Đón khách"
        },
        {
          "time": "11:30",
          "title": "Lễ thành hôn"
        },
        {
          "time": "12:00",
          "title": "Nâng ly"
        },
        {
          "time": "12:30",
          "title": "Chụp hình"
        },
        {
          "time": "13:00",
          "title": "Tiệc thân mật"
        }
      ],
      "reception": {
        "startsAt": "2027-10-24T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Chín năm Đinh Mùi",
        "venue": {
          "name": "Nhà hàng tiệc cưới Hoa Sen",
          "address": "Số 88 phố Minh Họa, Ngô Quyền, Hải Phòng",
          "mapUrl": "https://maps.google.com/?q=20.8600,106.6800"
        }
      }
    }
  },
  "invitation": {
    "greeting": "Trân trọng kính mời",
    "message": "Đến chung vui cùng gia đình\ntrong ngày trọng đại này."
  },
  "intro": {
    "kicker": "GỬI BẠN MỘT LỜI MỜI",
    "welcomePrefix": "Trân trọng kính mời",
    "startButtonLabel": "MỞ THIỆP",
    "titleLines": [
      "Ngày mình",
      "chung đôi"
    ],
    "image": {
      "id": "intro-photo",
      "url": "./assets/anh-cuoi.webp",
      "alt": "Ảnh cưới cô dâu chú rể",
      "focalPoint": {
        "x": 0.5,
        "y": 0.49
      }
    },
    "hero": {
      "id": "hero-photo",
      "url": "./assets/anh-cuoi.webp",
      "alt": "Ảnh cưới cô dâu chú rể",
      "focalPoint": {
        "x": 0.5,
        "y": 0.49
      }
    }
  },
  "gallery": [
    {
      "id": "album-01",
      "url": "./assets/story/anh-01.webp",
      "alt": "Cùng bước qua ngưỡng cửa"
    },
    {
      "id": "album-02",
      "url": "./assets/story/anh-02.webp",
      "alt": "Cười bên nhau"
    },
    {
      "id": "album-03",
      "url": "./assets/story/anh-03.webp",
      "alt": "Khoảnh khắc trao nhẫn"
    },
    {
      "id": "album-04",
      "url": "./assets/story/anh-04.webp",
      "alt": "Dạo bước qua sân"
    },
    {
      "id": "album-05",
      "url": "./assets/story/anh-05.webp",
      "alt": "Nắm tay bước vào nhà"
    },
    {
      "id": "album-06",
      "url": "./assets/story/anh-06.webp",
      "alt": "Bên bậc thềm"
    },
    {
      "id": "album-07",
      "url": "./assets/story/anh-07.webp",
      "alt": "Ngoảnh lại dưới mái hiên"
    },
    {
      "id": "album-08",
      "url": "./assets/story/anh-08.webp",
      "alt": "Chỉnh tay áo cho nhau"
    },
    {
      "id": "album-09",
      "url": "./assets/story/anh-09.webp",
      "alt": "Sân nhà ngày cưới"
    }
  ],
  "loveStory": [
    { "title": "Lần đầu gặp gỡ", "note": "Ngày ấy, mình còn là hai người lạ." },
    { "title": "Ngày mình yêu nhau", "note": "Từ ấy, mình kể nhau nghe chuyện mỗi ngày." },
    { "title": "Lời cầu hôn", "note": "Một câu hỏi, một tiếng đồng ý." },
    { "title": "Về chung một nhà", "note": "" }
  ],
  "music": {
    "track": {
      "id": "background-song",
      "url": "./assets/moi-duyen-vang.mp3",
      "title": "Mối Duyên Vàng"
    },
    "volume": 0.35,
    "loop": true
  },
  "wishes": {
    "maxVisibleEntries": 30
  },
  "rsvp": {
    "allowMessage": true
  },
  "gift": {
    "groom": {
      "bankName": "Ngân hàng Vietinbank",
      "accountName": "LAM VAN THAI",
      "accountNumber": "102869221909",
      "qr": {
        "id": "groom-gift-qr",
        "url": "./assets/qr-groom.svg",
        "alt": "Mã QR quà mừng nhà trai"
      }
    },
    "bride": {
      "bankName": "Ngân hàng Vietinbank",
      "accountName": "NGUYEN THI THUY",
      "accountNumber": "0000 3333 4444",
      "qr": {
        "id": "bride-gift-qr",
        "url": "./assets/qr-bride.svg",
        "alt": "Mã QR quà mừng nhà gái"
      }
    }
  },
  "footer": {
    "message": "Cảm ơn bạn đã dành thời gian\nvà tình cảm cho hai chúng mình."
  },
  "seo": {
    "title": "Wendding — Văn Thái \u0026 Ngọc Thúy",
    "description": "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng mình."
  },
  "templateData": {
    "sampleWishes": [
      {
        "name": "Ngọc Anh",
        "message": "Chúc hai bạn luôn giữ được sự dịu dàng và thấu hiểu dành cho nhau."
      },
      {
        "name": "Hoàng Nam",
        "message": "Chúc Tuấn và Linh một đời bình an bên nhau, ngày nào cũng có thật nhiều niềm vui."
      },
      {
        "name": "Thu Hà",
        "message": "Mong ngôi nhà nhỏ của hai bạn luôn đầy ắp tiếng cười và những điều ấm áp."
      },
      {
        "name": "Minh Đức",
        "message": "Chúc mừng ngày chung đôi! Chúc hai bạn mãi nắm tay nhau qua mọi mùa trong cuộc sống."
      },
      {
        "name": "Phương Anh",
        "message": "Chúc hai bạn trăm năm hạnh phúc, luôn thương nhau như những ngày đầu."
      },
      {
        "name": "Gia Hân",
        "message": "Thật vui khi được có mặt trong ngày đặc biệt này. Chúc hai bạn một hành trình thật đẹp!"
      }
    ]
  }
});
