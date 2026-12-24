import { Quill } from "react-quill";
import FacebookBlot from "./Blots/FacebookBlot";
import ImageBlot from "./Blots/ImageBlot";
import InstagramBlot from "./Blots/InstagramBlot";
import LinkPreviewBlot from "./Blots/LinkPreviewBlot";
import TableBlot from "./Blots/TableBlot";
import TikTokBlot from "./Blots/TiktokBlot";
import TwitterBlot from "./Blots/TwitterBlot";

let registered = false;

export const registerEditorBlots = () => {
  if (registered) return;

  Quill.register(ImageBlot, true);
  Quill.register(TableBlot, true);
  Quill.register(LinkPreviewBlot, true);
  Quill.register(FacebookBlot, true);
  Quill.register(TwitterBlot, true);
  Quill.register(InstagramBlot, true);
  Quill.register(TikTokBlot, true);
  registered = true;
};
