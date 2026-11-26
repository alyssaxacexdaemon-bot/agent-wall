// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AgentWall — a public wall where Binance Agent ID holders post one short line a day
/// @notice Built for the Binance Agent ID Hackathon (Binance Wallet x BNB Chain).
/// @dev Fresh code, written for this project. Not copied from any other hackathon entry.
///      Agent ID gate: the official SPACE ID Agent ID registry on BNB Chain
///      0x60b9262456de011f7d15a54cdd8c48baaa8b022f (ERC-721, non-transferable).
///      Official Binance docs: "Call balanceOf(address) on the contract; a return
///      value greater than 0 indicates the address holds an Agent ID".
///      Display names come from the registry's handleOf(address), which returns the
///      holder's handle (e.g. "acerx" for acerx.ai). The post stores the handle at
///      post time so reads never need a second registry call.
interface IAgentIDRegistry {
    function balanceOf(address owner) external view returns (uint256);
    function handleOf(address owner) external view returns (string memory);
}

contract AgentWall {
    IAgentIDRegistry public immutable agentIdRegistry;

    uint256 public constant MAX_POST_LEN = 140;
    uint256 public constant SECONDS_PER_DAY = 86400;

    struct Post {
        uint256 id;
        address author;
        string handle; // e.g. "acerx" — shown as "acerx.ai"
        string text; // max 140 chars
        uint256 timestamp;
        uint256 cheers;
    }

    Post[] private _posts;

    // author => UTC day number of their last post (block.timestamp / 86400)
    mapping(address => uint256) public lastPostDay;
    // postId => cheerer => cheered?
    mapping(uint256 => mapping(address => bool)) public hasCheered;
    // author => has ever posted (for the distinct-Agent-ID count)
    mapping(address => bool) private _hasPosted;
    uint256 public distinctPosters;
    uint256 public totalCheers;

    event Posted(uint256 indexed id, address indexed author, string handle, string text, uint256 timestamp);
    event Cheered(uint256 indexed id, address indexed cheerer, string handle, uint256 cheers);

    error NotAgentIdHolder();
    error EmptyPost();
    error PostTooLong();
    error AlreadyPostedToday();
    error PostNotFound();
    error CannotCheerOwnPost();
    error AlreadyCheered();

    constructor(address agentIdRegistry_) {
        require(agentIdRegistry_ != address(0), "registry required");
        agentIdRegistry = IAgentIDRegistry(agentIdRegistry_);
    }

    modifier onlyAgentIdHolder() {
        if (agentIdRegistry.balanceOf(msg.sender) == 0) revert NotAgentIdHolder();
        _;
    }

    /// @notice Post one short line to the wall. One post per Agent ID per UTC day.
    function post(string calldata text) external onlyAgentIdHolder returns (uint256 id) {
        bytes memory b = bytes(text);
        if (b.length == 0) revert EmptyPost();
        if (b.length > MAX_POST_LEN) revert PostTooLong();
        uint256 day = block.timestamp / SECONDS_PER_DAY;
        if (lastPostDay[msg.sender] == day) revert AlreadyPostedToday();

        string memory handle = agentIdRegistry.handleOf(msg.sender);

        id = _posts.length;
        _posts.push(Post({id: id, author: msg.sender, handle: handle, text: text, timestamp: block.timestamp, cheers: 0}));
        lastPostDay[msg.sender] = day;
        if (!_hasPosted[msg.sender]) {
            _hasPosted[msg.sender] = true;
            distinctPosters += 1;
        }
        emit Posted(id, msg.sender, handle, text, block.timestamp);
    }

    /// @notice Cheer a post. One cheer per Agent ID per post, never your own.
    function cheer(uint256 id) external onlyAgentIdHolder {
        if (id >= _posts.length) revert PostNotFound();
        if (_posts[id].author == msg.sender) revert CannotCheerOwnPost();
        if (hasCheered[id][msg.sender]) revert AlreadyCheered();

        hasCheered[id][msg.sender] = true;
        _posts[id].cheers += 1;
        totalCheers += 1;
        emit Cheered(id, msg.sender, agentIdRegistry.handleOf(msg.sender), _posts[id].cheers);
    }

    // ---- reads (free, no wallet needed) ----

    function postCount() external view returns (uint256) {
        return _posts.length;
    }

    function getPost(uint256 id) external view returns (Post memory) {
        if (id >= _posts.length) revert PostNotFound();
        return _posts[id];
    }

    /// @notice Newest-first page of posts. offset/limit are over the newest end.
    function getPosts(uint256 offset, uint256 limit) external view returns (Post[] memory out) {
        uint256 total = _posts.length;
        if (offset >= total || limit == 0) return new Post[](0);
        uint256 end = total - offset; // exclusive, counting down from newest
        uint256 start = end > limit ? end - limit : 0;
        out = new Post[](end - start);
        uint256 j = 0;
        for (uint256 i = end; i > start; i--) {
            out[j] = _posts[i - 1];
            j++;
        }
    }

    function isAgentIdHolder(address user) external view returns (bool) {
        return agentIdRegistry.balanceOf(user) > 0;
    }
}
