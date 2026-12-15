import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3000);
  p.on("pageerror", (e) => console.log(e));
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  const click = (s) => p.getByText(s, { exact: true }).first().click();
  await click("New campaign");
  await p.getByLabel("Video title").fill("Test");
  await click("Save campaign");
  assert.equal(await p.locator(".task").count(), 18);
  await p.locator(".task button").first().click();
  await p.getByText('Skip',{exact:true}).nth(1).click();
  await p.locator("nav button").nth(1).click();
  await click("Add post");
  await p.getByLabel("Post title").fill("clip");
  await click("Save post");
  await p.getByLabel("Post status").selectOption("Published");
  await click("Links");
  await p.getByLabel("YouTube video URL").fill("https://youtu.be/2Sc_Xwg4UsE");
  await p.getByLabel("Public playlist URL or ID").fill("PLxyz");
  assert.match(await p.locator("article").innerText(), /list=PLxyz/);
  await p.reload();
  assert.match(
    await p.locator("article").innerText(),
    /1 complete · 1 skipped/,
  );
  await p.locator("nav button").nth(1).click();
  assert.equal(await p.getByLabel("Post status").inputValue(), "Published");
  await p.setViewportSize({ width: 375, height: 810 });
  assert(await p.evaluate(() => document.body.scrollWidth <= 375));
  const download = p.waitForEvent("download");
  await click("Export");
  const path = await (await download).path();
  p.on("dialog", (d) => d.accept());
  await click("Remove demos");
  await p.locator("input[type=file]").setInputFiles(path);
  await p.locator(".campaign").nth(3).waitFor();
  console.log("PASS");
} finally {
  await browser.close();
}
