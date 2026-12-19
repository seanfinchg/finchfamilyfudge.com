// src/components/Footer.tsx
import type React from "react";

const REPO = "https://github.com/seanfinchg/finchfamilyfudge.com";
const build = __BUILD_INFO__;
const shortSha = build.commit?.slice(0, 7);
const link = "text-finchGold hover:text-yellow-400";

const Footer: React.FC = () => {
  return (
    <footer className="bg-darkBg p-4 text-center text-lightText w-full">
      <p>&copy; {new Date().getFullYear()} Finch Family Fudge. All rights reserved.</p>
      <p>
        Visit my other website:{" "}
        <a href="https://seanfinch.com" className="text-finchGold hover:text-yellow-400">
          seanfinch.com
        </a>
      </p>
      {/* Which release is live: "v2026.12.3 · a1b2c3d · Source" (plus the context off production). */}
      <p className="mt-2 text-xs opacity-70" title={`Built ${build.builtAt}`}>
        {build.version && <>v{build.version} · </>}
        {shortSha && (
          <>
            <a href={`${REPO}/commit/${build.commit}`} className={link}>
              {shortSha}
            </a>
            {" · "}
          </>
        )}
        {build.context !== "production" && <>{build.context} · </>}
        <a href={REPO} className={link}>
          Source
        </a>
      </p>
    </footer>
  );
};

export default Footer;
