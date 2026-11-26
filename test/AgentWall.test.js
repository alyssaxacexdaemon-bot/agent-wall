const { expect } = require("chai");
const { ethers } = require("hardhat");

const DAY = 86400;
const ONE_LINE = "Shipped the first version of my agent today. It finally works.";

describe("AgentWall", function () {
  let registry, wall, acerx, bob, carol, stranger;

  beforeEach(async function () {
    [acerx, bob, carol, stranger] = await ethers.getSigners();
    const Mock = await ethers.getContractFactory("MockAgentID");
    registry = await Mock.deploy();
    const Wall = await ethers.getContractFactory("AgentWall");
    wall = await Wall.deploy(await registry.getAddress());
    await registry.mint(acerx.address, "acerx");
    await registry.mint(bob.address, "bob");
    await registry.mint(carol.address, "carol");
  });

  it("rejects posts from anyone without an Agent ID", async function () {
    await expect(wall.connect(stranger).post(ONE_LINE)).to.be.revertedWithCustomError(wall, "NotAgentIdHolder");
  });

  it("rejects cheers from anyone without an Agent ID", async function () {
    await wall.connect(acerx).post(ONE_LINE);
    await expect(wall.connect(stranger).cheer(0)).to.be.revertedWithCustomError(wall, "NotAgentIdHolder");
  });

  it("posts, stores the .ai handle, and counts distinct posters", async function () {
    await expect(wall.connect(acerx).post(ONE_LINE)).to.emit(wall, "Posted");
    const p = await wall.getPost(0);
    expect(p.author).to.equal(acerx.address);
    expect(p.handle).to.equal("acerx");
    expect(p.text).to.equal(ONE_LINE);
    expect(p.cheers).to.equal(0);
    expect(await wall.postCount()).to.equal(1);
    expect(await wall.distinctPosters()).to.equal(1);
    expect(await wall.isAgentIdHolder(acerx.address)).to.equal(true);
    expect(await wall.isAgentIdHolder(stranger.address)).to.equal(false);
  });

  it("enforces one post per Agent ID per UTC day, then allows the next day", async function () {
    await wall.connect(acerx).post(ONE_LINE);
    await expect(wall.connect(acerx).post("again today")).to.be.revertedWithCustomError(wall, "AlreadyPostedToday");
    // a different holder can still post the same day
    await wall.connect(bob).post("Bob built something too.");
    expect(await wall.distinctPosters()).to.equal(2);
    // next UTC day, acerx can post again
    await ethers.provider.send("evm_increaseTime", [DAY]);
    await ethers.provider.send("evm_mine");
    await wall.connect(acerx).post("Day two, still building.");
    expect(await wall.postCount()).to.equal(3);
  });

  it("rejects empty posts and posts over 140 chars", async function () {
    await expect(wall.connect(acerx).post("")).to.be.revertedWithCustomError(wall, "EmptyPost");
    await expect(wall.connect(acerx).post("x".repeat(141))).to.be.revertedWithCustomError(wall, "PostTooLong");
    await wall.connect(acerx).post("x".repeat(140)); // exactly 140 is fine
  });

  it("cheers once per holder per post, never your own, and totals cheers", async function () {
    await wall.connect(acerx).post(ONE_LINE);
    await expect(wall.connect(acerx).cheer(0)).to.be.revertedWithCustomError(wall, "CannotCheerOwnPost");
    await wall.connect(bob).cheer(0);
    await expect(wall.connect(bob).cheer(0)).to.be.revertedWithCustomError(wall, "AlreadyCheered");
    await wall.connect(carol).cheer(0);
    expect((await wall.getPost(0)).cheers).to.equal(2);
    expect(await wall.totalCheers()).to.equal(2);
    await expect(wall.connect(bob).cheer(99)).to.be.revertedWithCustomError(wall, "PostNotFound");
  });

  it("returns newest-first pages and the leaderboard order by cheers", async function () {
    await wall.connect(acerx).post("Post A by acerx");
    await wall.connect(bob).post("Post B by bob");
    await wall.connect(carol).post("Post C by carol");
    await wall.connect(bob).cheer(0);
    await wall.connect(carol).cheer(0); // A: 2 cheers
    await wall.connect(acerx).cheer(1); // B: 1 cheer
    const page = await wall.getPosts(0, 10);
    expect(page.length).to.equal(3);
    expect(page[0].text).to.equal("Post C by carol"); // newest first
    expect(page[2].text).to.equal("Post A by acerx");
    const sorted = [...page].sort((a, b) => Number(b.cheers - a.cheers));
    expect(sorted[0].text).to.equal("Post A by acerx");
    expect(sorted[0].cheers).to.equal(2);
    expect(await wall.getPosts(2, 10).then((r) => r.length)).to.equal(1); // paging
  });

  async function timeNow() {
    return (await ethers.provider.getBlock("latest")).timestamp;
  }
});
