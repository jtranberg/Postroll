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
  assert.equal(await p.locator(".task").count(), 19);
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
  assert.equal(await p.locator('.task').nth(11).getByText('OpeninApp').count(),1)
  assert.equal(await p.locator('.task').nth(1).getByText('TubeBuddy').count(),1)
  const icon=await p.locator('link[rel=icon]').getAttribute('href')
  assert.equal(icon,'./postroll-icon.svg')
  await p.locator('.tooltrigger').click()
  await click('Add tool')
  await p.getByLabel('Tool name').fill('My Studio')
  await p.getByLabel('Website URL').fill('https://example.org')
  await p.getByLabel('Category').fill('Custom')
  await p.locator('fieldset input').first().check()
  await click('Save tool')
  await p.getByLabel('Edit My Studio').click()
  await p.getByLabel('Tool name').fill('Production')
  await click('Save tool')
  await p.reload()
  await p.locator('.task').first().getByText('Production').waitFor()
  await p.locator('.tooltrigger').click()
  await p.getByLabel('Remove Production').click()
  await p.getByLabel('Close toolbox').click()
  assert.equal(await p.getByText('Production',{exact:true}).count(),0)
  assert(await p.evaluate(()=>document.body.scrollWidth<=375))
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("postroll.v1"));
    data[0].checks = Array(18).fill(1);
    localStorage.setItem("postroll.v1", JSON.stringify(data));
  });
  await p.reload();
  await p.locator(".campaign").first().click();
  await p.getByText(/18 complete · 0 skipped · 1 remaining/).waitFor();
  const reuse = p.locator(".task").nth(2);
  assert.match(await reuse.innerText(), /Check thumbnail reuse/);
  await reuse.locator("button").first().click();
  await p.getByText("All 19 items reviewed.").waitFor();
  await click("Notes");
  const views = p.getByLabel("Views", {exact:true});
  await views.fill("27");
  await p.getByLabel("Average view (m:ss)").fill("1:11");
  await click("Save entry");
  await views.fill("30");
  await p.getByLabel("What changed?").fill("Updated thumbnail");
  await click("Save entry");
  await p.getByText("(+3 vs previous)").waitFor();
  assert(await p.evaluate(()=>document.body.scrollWidth<=375));
  const exportLog = p.waitForEvent("download");
  await click("Export");
  const backupPath = await (await exportLog).path();
  await p.locator(".snapshot button").first().click();
  assert.equal(await p.locator(".snapshot").count(),1);
  await p.locator("input[type=file]").setInputFiles(backupPath);
  await click("Notes");
  await p.getByText("Updated thumbnail").waitFor();
  await p.reload();
  await click("Notes");
  await p.getByText("(+3 vs previous)").waitFor();
  console.log("PASS");
} finally {
  await browser.close();
}
