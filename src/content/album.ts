export type Photo = {
  src: string;
  alt: string;
};

export type Chapter = {
  id: string;
  kicker: string;
  title: string;
  line: string;
  photos: Photo[];
  /** Optional 3-part message that flows between the photos (see StoryChapter). */
  story?: string[];
  /**
   * Optional custom photo flow. "close" = 6 photos with 5 messages (CloseFlow);
   * "bright" = 4 photos with 1 message (BrightFlow); "scrapbook" = 12 photos with 3 messages
   * (ScrapbookFlow). A closing line is optional.
   */
  flow?: { variant: "close" | "bright" | "scrapbook" | "summer" | "workshop"; messages: string[]; closing?: string };
};

const shot = (id: string, alt: string, extension = "jpg"): Photo => ({
  src: `/media/photos/${id}.${extension}`,
  alt,
});

const lucbanStory = [
  "The day na finally, nakita at nakatabi na kita in person. I still remember yung kaba, excitement, and butterflies sa stomach ko habang hinihintay kitang makita.",
  "Parang ang surreal lang na after all those messages and calls, finally, nasa harap na kita. Medyo nakakakaba, pero sobra ang saya ng puso ko.",
  "It was a simple moment, pero one of the sweetest memories I'll always treasure. At kung babalikan ko man ang araw na iyon, ikaw pa rin ang hahanapin at pipiliin kong makasama.",
  "And one thing I'll never forget was how you didn't want me to leave that day. Parang pareho nating gustong huminto muna ang oras para mas humaba pa ang sandaling magkasama tayo. If only we could stay in that moment a little longer. But I'm happy knowing na hindi lang iyon ang huli, kundi simula pa lang ng marami pang araw na magkasama nating bubuuin.",
];

const flowersStory = [
  "Those were the first flowers I ever made in my life. Hindi man sila perfect, pero bawat isa ginawa ko with so much love, knowing na ikaw ang makakatanggap.",
  "I still remember how happy I felt seeing you hold them, pero mas tumatak sa akin yung smile mo habang hawak mo sila.",
  "Doon ko na-realize na sometimes, hindi kailangang maging perfect ang isang bagay para maging special. Basta galing sa puso, at para sa taong mahal mo.",
  "And after that little moment, we continued our day at Bantayog Farm, making even more memories together.",
];

const brightMessage =
  "Ang daming kulay sa paligid, ang daming magagandang bagay na makikita, pero ikaw pa rin talaga ang pinaka-nagpapaganda ng araw ko. I love how we can be silly, laugh at little things, and enjoy even the simplest moments together. Hindi ko alam kung dahil ba sa lugar o dahil kasama kita, pero that day felt a little brighter and a lot more special.";

const waterMessage =
  "A slow afternoon, tahimik na paligid, at ikaw na katabi ko. Walang kailangang madaliin, walang kailangang isipin. Just enjoying the moment and being together. Ang simple lang ng araw na iyon, pero somehow, it became one of those moments I wish I could pause a little longer. Kasi minsan, peace isn't really about the place, it's about having you beside me.";
const waterClosing =
  "Hindi man natin kayang pahintuin ang oras, sana marami pa tayong ganitong hapon na magkasama, tahimik at masaya.";

const workshopMessage =
  "I love moments like this, yung simpleng magkatabi lang tayo habang may ginagawa. Helping you with your project may seem like an ordinary thing, pero for me, it's another memory worth keeping. I love seeing you work on something you care about, and I'm happy that I get to be part of it, kahit sa maliliit na paraan. Maybe that's what I love about us, hindi lang tayo magkasama sa happy moments, but we're also here to support each other in the little things.";
const workshopClosing =
  "Hindi man pareho ang mga ginagawa natin, ang sarap isipin na unti-unti tayong natututong bumuo ng mga bagay, magkasama.";

/** Opening note, photo caption, handwritten-style note, then the closing line. */
const mallMessages = [
  "Minsan, mall lang, kain together, konting picture, at simpleng ikot-ikot.",
  "Pero ang saya lang na may mga araw tayong walang ibang iniisip kundi ang mag-enjoy at sulitin ang oras natin together.",
  "Walang stress, walang worries, just you and me, making little memories.",
];
const mallClosing = "Kasi kahit saan pa tayo mapunta, basta kasama kita, parang laging worth it ang araw.";

const closeMessages = [
  "Ang sarap lang balikan ng mga ganitong moments, yung malapit lang ako sa'yo, nakikita ko bawat ngiti mo, at naririnig ko ang tawa mong hindi nakakasawa.",
  "Minsan nahuhuli ko na lang ang sarili kong nakatingin sa'yo, thinking how lucky I am to have you this close.",
  "Kahit ilang beses pa kitang makita, iba pa rin yung feeling.",
  "Parang sa bawat tingin, may bagong dahilan para mas lalo kitang mahalin.",
  "And honestly, kung may lugar man na gusto kong balikan palagi, it's right here beside you.",
];

export const chapters: Chapter[] = [
  {
    id: "lucban",
    kicker: "march 13, 2024",
    title: "Our first meet at Lucban, Quezon",
    line: lucbanStory.join(" "),
    story: lucbanStory,
    photos: [
      shot("8de972e0-a78c-4488-9929-ea0136fee8ec", "A photo of you from our first meet in Lucban, Quezon"),
      shot("da447701-c49f-4e73-a714-26c24325d622", "Our first meet at Lucban, Quezon"),
      shot("1b5b1277-5938-4d26-a40d-09c7162a37fe", "Another memory from our first meet in Lucban, Quezon"),
    ],
  },
  {
    id: "flowers",
    kicker: "",
    title: "The flowers",
    line: flowersStory.join(" "),
    story: flowersStory,
    photos: [
      shot("0e7e2689-ed95-49e8-824f-c8800593597f", "You, holding a bouquet of pink tulips"),
      shot("25a4f82b-9125-4557-81a2-c63c063a48ff", "You with flowers, in front of a heart made of plants"),
      shot("66d87c98-a52d-4d22-a8db-629e0414c3f8", "Me, in front of the same heart of plants"),
    ],
  },
  {
    id: "close",
    kicker: "",
    title: "Ganito Kalapit",
    line: closeMessages.join(" "),
    flow: {
      variant: "close",
      messages: closeMessages,
    },
    photos: [
      shot("8c2e6b5e-0fbe-499c-b90b-077b257d2c7b", "The two of us, close, smiling"),
      shot("39b3a9ef-f8d6-4f97-80e0-6390e47df06e", "The two of us laughing with our eyes closed"),
      shot("da561a2d-a949-494f-9b49-99c625fd7ff5", "A close photo of the two of us"),
      shot("62cb1251-d685-4489-a210-eba115a97007", "The two of us being silly, very close"),
      shot("this-close-06", "The two of us close together, smiling softly"),
      shot("this-close-07", "The two of us being playful and silly together"),
    ],
  },
  {
    id: "bright",
    kicker: "",
    title: "A bright day",
    line: brightMessage,
    flow: {
      variant: "bright",
      messages: [brightMessage],
    },
    photos: [
      shot("feb5c2d6-fac7-438a-ab31-b1d922bbf11b", "The two of us on a colorful garden path"),
      shot("d10bfec8-d2e4-4b60-81da-90dce5a1d003", "The two of us with big painted hearts"),
      shot("7a1f02ec-0e95-47c1-90ac-d09bfa91b45a", "The two of us playing beside the painted hearts"),
      shot("bright-day-04", "Our matching marks from that bright day together"),
    ],
  },
  {
    id: "ordinary",
    kicker: "",
    title: "Kahit Saan",
    line: [...mallMessages, mallClosing].join(" "),
    flow: {
      variant: "scrapbook",
      messages: mallMessages,
      closing: mallClosing,
    },
    photos: [
      shot("mall-dates-01", "The two of us dressed up together on a mall date"),
      shot("mall-dates-02", "The two of us holding snacks together at the mall"),
      shot("mall-dates-03", "The two of us walking hand in hand outside the mall"),
      shot("mall-dates-04", "The two of us smiling together while wearing glasses"),
      shot("mall-dates-05", "Our photobooth strips from one of our mall dates"),
      shot("mall-dates-06", "The two of us together on a bright mirror date"),
      shot("mall-dates-07", "The two of us showing our photobooth strips together"),
      shot("mall-dates-09", "The two of us smiling together over a quick mall date"),
      shot("mall-dates-11", "The two of us posing together in white outfits"),
      shot("mall-dates-14", "The two of us beside the glowing mirror"),
      shot("mall-dates-15", "One of our sweet little food moments together", "png"),
      shot("mall-dates-16", "Another little food memory from our mall date"),
    ],
  },
  {
    id: "water",
    kicker: "",
    title: "Somewhere by the water",
    line: waterMessage,
    flow: {
      variant: "summer",
      messages: [waterMessage],
      closing: waterClosing,
    },
    photos: [
      shot("4e6420c2-ad50-4392-bb41-21b848fe8e76", "You by the water, making a peace sign"),
      shot("f2f0f231-79da-4d65-a3b3-31416d121f13", "The two of us by the water"),
      shot("c15327ac-2b22-4e5c-9516-4c598b54a0b2", "The two of us under a roof, on the same trip"),
      shot("f555bc3e-3a15-4200-a066-3495a35c3cd2", "The two of us close together on that trip"),
    ],
  },
  {
    id: "making",
    kicker: "",
    title: "Making something",
    line: workshopMessage,
    flow: {
      variant: "workshop",
      messages: [workshopMessage],
      closing: workshopClosing,
    },
    photos: [
      shot("619ba4d9-68e0-4115-8df3-9865124e0bea", "The two of us making something together at a table"),
      shot("making-something-02", "The two of us together while making something special"),
    ],
  },
];

export const films = [
  "/media/videos/9ff73ba0-894b-491e-87de-0b15326be48f.mp4",
  "/media/videos/f4461acd-85e3-4f99-b64d-6d25606141bb.mp4",
  "/media/videos/17cb4c1d-649b-4f11-b54b-93c8752d67af.mp4",
  "/media/videos/f029e160-af2e-4fa0-83bc-725767920c50.mp4",
  "/media/videos/b6ad8484-a9b5-4820-90dc-6efe8b0fd92f.mp4",
];

export const closing = {
  title: "Ginawa ko ito nang buong puso para sa'yo.",
  line: "Bawat larawan, bawat salitang isinulat, at bawat linyang binuo ko sa code ay may kaunting bahagi ng pagmamahal ko. Baka hindi man nito kayang sabihin lahat ng nararamdaman ko, sana sa bawat pahina, makita mo kung gaano kita kamahal. Dahil sa likod ng bawat detalyeng ginawa ko, iisa lang ang dahilan — ikaw, at ang pagmamahal ko sa'yo magpakailanman. ❤️",
};
