// 掲載例のみ。実際の店舗情報が入るとこのデータは使わない。
function sampleContent(dates, now) {
  const cast = [
    {
      name: '一ノ瀬 れい', age: 27, height: 162, photo: 'rei.webp', isNew: true,
      message: 'れいです。まだちょっと緊張してます。\nしばらくはお昼に出ることが多くなりそうです。',
    },
    {
      name: '白石 さき', age: 28, height: 158, photo: 'saki.webp',
      message: '猫と暮らしてます。スマホの写真、ほぼうちの子です🐈',
    },
    {
      name: '水瀬 みお', age: 29, height: 165, photo: 'mio.webp',
      message: '髪、ばっさり切りました。\n前の写真で覚えてくださってた方、びっくりしたかな。',
    },
    {
      name: '綾瀬 りな', age: 26, height: 156, photo: 'rina.webp', isNew: true,
      message: 'りなです！ 方向音痴なので毎回ちょっと早く家を出てます。笑',
    },
    {
      name: '桐谷 えま', age: 30, height: 167, photo: 'ema.webp',
      message: '平日はだいたい夕方から。静かに過ごすのも好きです。',
    },
    {
      name: '朝比奈 ゆい', age: 29, height: 160, photo: 'yui.webp',
      message: 'よく笑うねって言われます。実はけっこう人見知りです。',
    },
    {
      name: '黒木 あや', age: 33, height: 166, photo: 'aya.webp',
      message: '最近また泳ぎ始めました。\n週に一度、仕事帰りにひと泳ぎするのが楽しみです。',
    },
    {
      name: '橘 せな', age: 31, height: 163, photo: 'sena.webp',
      message: 'お休みの日は野球を見に行きます。外野席派です！',
    },
    {
      name: '花咲 まい', age: 26, height: 159, photo: 'mai.webp',
      message: 'まいです。名前、ひらがなで覚えてね。',
    },
  ];
  const name = number => cast[number - 1].name;
  // 日付をまたいでも同じ曜日のシフトが移動しないようにする。
  const roster = {
    月: [[6,'11:00','15:30'], [2,'13:30','18:00'], [3,'17:00','22:30'], [5,'19:30','翌1:00']],
    火: [[1,'11:00','16:30'], [2,'12:30','19:00'], [4,'15:00','20:00'], [3,'17:30','23:00'], [5,'20:00','翌2:00']],
    水: [[1,'11:30','17:00'], [4,'13:00','18:30'], [2,'15:30','21:00'], [5,'18:00','翌0:30'], [3,'20:00','翌2:00']],
    木: [[7,'12:00','16:00'], [8,'13:30','19:00'], [6,'17:00','22:00'], [9,'19:00','翌1:30']],
    金: [[2,'11:00','18:00'], [1,'13:00','17:30'], [7,'16:00','21:30'], [5,'18:00','翌1:00'], [9,'20:30','翌2:00']],
    土: [[4,'11:00','15:00'], [8,'12:30','20:00'], [3,'14:00','20:30'], [6,'17:00','23:00'], [5,'19:00','翌1:30']],
    日: [[1,'11:00','16:00'], [6,'13:00','19:00'], [7,'16:30','21:00'], [3,'18:00','翌0:00']],
  };
  const days = dates.map(({ key, day }) => ({
    date: key,
    shifts: roster[day].map(([number, start, end]) => ({
      name: name(number), time: start + '〜' + end,
    })),
  }));

  return {
    preview: true,
    store: { hours: '11:00〜翌2:00' },
    cast,
    features: [
      { name: name(1), label: '新人紹介', photo: 'cover-rei.webp', mobileFocus: 53 },
      { name: name(2), label: '今月のピックアップ', photo: 'cover-saki.webp', mobileFocus: 54 },
      { name: name(3), label: '写メ日記', photo: 'cover-mio.webp', mobileFocus: 65, diary: true },
    ],
    ranking: [name(2), name(5), name(3)],
    schedule: { checkedAt: now.toISOString(), days },
    diary: {
      entries: [
        {
          name: name(1), title: '食べかけでごめんね', photo: 'pudding.webp', datetime: '2026-12-15T16:48:00+09:00',
          body: '写真撮ろうと思ってたのに、ふた開けた瞬間に忘れた。笑\n\nかためのプリンが好きです🍮',
        },
        {
          name: name(3), title: '片方あった！', photo: 'earrings.webp', datetime: '2026-12-15T12:17:00+09:00',
          body: '昨日なくしたピアス、デニムの折り返しのところに入ってました。\nどこで落としたか一緒に考えてくれた方、ありがとう。お騒がせしました。',
        },
        {
          name: name(2), title: 'そこ私のとこなんだけど', photo: 'cat.webp', datetime: '2026-12-14T23:06:00+09:00',
          body: 'ただいまー\n\n……端っこ借りて寝ます。おやすみなさい🐾',
        },
        {
          name: name(4), title: '初日、終わりました', photo: 'shoes.webp', datetime: '2026-12-13T17:32:00+09:00',
          body: 'りなです！\n緊張しすぎて朝は靴ひも結ぶのに手が震えたよ〜\n帰りは駅まで歩く余裕がありました。\n\n次は火曜日の15時からです。またね！',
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
