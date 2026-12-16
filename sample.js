// 確認用データ。実際の店舗情報を入力すると自動で表示を終了します。
function sampleContent(dates, now) {
  const cast = [
    {
      name: '一ノ瀬 れい', age: 27, height: 162, photo: 'cast-1.webp', isNew: true,
      message: 'はじめまして、れいです。おいしいコーヒーと映画が好きです。最近観たお気に入りの一本を、ぜひ教えてください。',
    },
    {
      name: '白石 さき', age: 28, height: 158, photo: 'cast-2.webp',
      message: '休日はよく散歩に出かけます。路地裏に小さなパン屋さんを見つけた日は、それだけで幸せです。',
    },
    {
      name: '水瀬 みお', age: 29, height: 165, photo: 'cast-3.webp',
      message: '季節のお花を飾るのが好きです。初対面でも自然にお話しできるような、穏やかな時間を一緒に過ごせたらうれしいです。',
    },
    {
      name: '綾瀬 りな', age: 26, height: 156, photo: 'cast-4.webp', isNew: true,
      message: '最近はお菓子づくりに夢中です。人のお話を聞くのも大好きなので、気軽に話しかけてくださいね。',
    },
    {
      name: '桐谷 えま', age: 30, height: 167, photo: 'cast-5.webp',
      message: '好きなものはピアノの音色と夜景。お互いに肩の力を抜いて、ゆっくりお話しできたらうれしいです。',
    },
    {
      name: '朝比奈 ゆい', age: 29, height: 160, photo: 'cast-6.webp',
      message: '笑うと目がなくなるね、とよく言われます。楽しかったこと、最近夢中になっていることを聞かせてください。',
    },
    {
      name: '黒木 あや', age: 33, height: 166, photo: 'cast-7.webp',
      message: '読書と美術館巡りが好きです。ひと息つけるような、あたたかな時間をご一緒しましょう。',
    },
    {
      name: '橘 せな', age: 31, height: 163, photo: 'cast-8.webp',
      message: '旅が好きで、行ってみたい場所のリストがどんどん増えています。おすすめの街があったら教えてください。',
    },
    {
      name: '花咲 まい', age: 26, height: 159, photo: 'cast-9.webp',
      message: '初めは緊張しますが、慣れるとよく笑います。お互いの好きな音楽の話から始めませんか。',
    },
  ];
  const name = number => cast[number - 1].name;
  const roster = [
    [1, 2, 4, 3, 5], [6, 1, 9, 2], [7, 3, 5, 8, 9],
    [4, 8, 2], [2, 5, 6, 1, 7], [8, 4, 7, 3], [9, 2, 1, 4, 6],
  ];
  const slots = [
    [11, 19], [12, 21], [14, 22], [16, 24], [18, 26],
  ];
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: 'numeric', hourCycle: 'h23' }).format(now));
  const clock = value => (value >= 24 ? '翌' : '') + (value % 24) + ':00';
  const days = dates.map(({ key }, day) => ({
    date: key,
    shifts: roster[day].map((number, slot) => {
      const [start, end] = slots[slot];
      let status = '';
      if (day === 0) {
        if (hour >= end) status = '受付終了';
        else if (hour < start) status = clock(start) + '〜ご案内';
        else status = 'すぐにご案内可能';
      }
      return { name: name(number), time: clock(start) + ' 〜 ' + clock(end), status };
    }),
  }));
  const posted = hours => new Date(now.getTime() - hours * 3600000).toISOString();

  return {
    preview: true,
    store: { hours: '11:00〜翌2:00' },
    cast,
    features: [
      { name: name(1), title: 'New Face', label: '新人入店', photo: 'main-rei.webp' },
      { name: name(2), title: 'Pick Up', label: '今月の注目女性', photo: 'main-saki.webp', mobileFocus: 61 },
      { name: name(3), title: 'Photo Diary', label: '写メ日記', photo: 'main-mio.webp', mobileFocus: 75, diary: true },
    ],
    ranking: [name(2), name(5), name(3)],
    schedule: { checkedAt: now.toISOString(), days },
    diary: {
      entries: [
        {
          name: name(1), title: '出勤前に、ちょっと寄り道', photo: 'diary-1.webp', datetime: posted(1),
          body: 'いつものカフェでいちごのショートケーキを見つけちゃいました。コーヒーだけのつもりだったのに、今日は特別。ラテのハートもきれいで、ちょっといいことがありそうです。',
        },
        {
          name: name(3), title: 'お部屋に白いお花を', photo: 'diary-2.webp', datetime: posted(3),
          body: 'お花屋さんで選んだ小さな白いブーケ。朝の光が当たる場所に飾ってみました。鏡の前に座る楽しみがひとつ増えました。',
        },
        {
          name: name(2), title: '帰り道のきらきら', photo: 'diary-3.webp', datetime: posted(16),
          body: '駅までの並木道がライトアップされていました。いつもならすぐ電車に乗るところを、今日はひと駅ぶん歩いてしまいました。写真で少しだけおすそ分けです。',
        },
        {
          name: name(4), title: '最近のお気に入り', photo: 'diary-4.webp', datetime: posted(22),
          body: 'ふんわりお花の香りがする小さな香水。お出かけの前に少しつけるのがお気に入りです。今日はパールのピアスと合わせてみました。',
        },
      ],
    },
    prices: [
      { label: '60分', price: '15,000円' },
      { label: '90分', price: '22,000円' },
      { label: '120分', price: '29,000円' },
    ],
    fees: [
      { label: '指名料', price: '1,000円' },
      { label: '延長 30分', price: '8,000円' },
      { label: '交通費', price: 'エリア別' },
    ],
  };
}
