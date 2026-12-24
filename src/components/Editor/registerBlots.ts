import { Quill } from "react-quill";
import FacebookBlot from "./Blots/FacebookBlot";
import InstagramBlot from "./Blots/InstagramBlot";
import TikTokBlot from "./Blots/TiktokBlot";
import TwitterBlot from "./Blots/TwitterBlot";

let registered = false;

export const registerEditorBlots = () => {
  if (registered) return;

  Quill.register(FacebookBlot, true);
  Quill.register(TwitterBlot, true);
  Quill.register(InstagramBlot, true);
  Quill.register(TikTokBlot, true);
  registered = true;
};
