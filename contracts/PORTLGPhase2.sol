// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {IERC20Minimal} from "./interfaces/IERC20Minimal.sol";

/// @title PORTLGPhase2
/// @notice POT subscriptions, credit-gated actions, funded rewards and pause controls.
/// @dev USD/card payments are external; only an authorized operator can credit a verified top-up.
contract PORTLGPhase2 {
    uint256 public constant INITIAL_CREDITS = 1_000;
    uint256 public constant MINIMUM_ACTION_CREDITS = 200;
    string public constant BRIDGE_URL = "https://bridge.portaldot.dev/";
    IERC20Minimal public immutable potToken;
    address public owner;
    uint256 public subscriptionPrice;
    uint256 public rewardPerAction;
    bool public paused;

    struct Account { bool subscribed; uint256 credits; uint256 pendingRewards; }
    mapping(address => Account) private accounts;

    event Subscribed(address indexed account, uint256 amount, uint256 creditsGranted);
    event SubscriptionRenewed(address indexed account, uint256 amount, uint256 creditsGranted);
    event ProtectedActionExecuted(address indexed account, uint256 creditsRemaining, uint256 rewardAccrued);
    event CreditsToppedUp(address indexed account, uint256 creditsAdded, address indexed operator);
    event RewardsClaimed(address indexed account, uint256 amount);
    event RewardPerActionUpdated(uint256 oldAmount, uint256 newAmount);
    event SubscriptionPriceUpdated(uint256 oldAmount, uint256 newAmount);
    event Paused(address indexed operator);
    event Unpaused(address indexed operator);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() { require(msg.sender == owner, "Not owner"); _; }
    modifier whenNotPaused() { require(!paused, "PORTLG paused"); _; }

    constructor(address tokenAddress, uint256 initialPrice, uint256 initialReward) {
        require(tokenAddress != address(0), "Invalid POT token");
        require(initialPrice > 0, "Price is zero");
        potToken = IERC20Minimal(tokenAddress);
        owner = msg.sender;
        subscriptionPrice = initialPrice;
        rewardPerAction = initialReward;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function subscribe() external whenNotPaused {
        Account storage a = accounts[msg.sender];
        require(!a.subscribed, "Already subscribed");
        _safeTransferFrom(msg.sender, address(this), subscriptionPrice);
        a.subscribed = true;
        a.credits = INITIAL_CREDITS;
        emit Subscribed(msg.sender, subscriptionPrice, INITIAL_CREDITS);
    }

    function renewSubscription() external whenNotPaused {
        Account storage a = accounts[msg.sender];
        require(a.subscribed, "Not subscribed");
        require(a.credits <= MINIMUM_ACTION_CREDITS, "Credits remain");
        _safeTransferFrom(msg.sender, address(this), subscriptionPrice);
        a.credits = INITIAL_CREDITS;
        emit SubscriptionRenewed(msg.sender, subscriptionPrice, INITIAL_CREDITS);
    }

    function protectedAction() external whenNotPaused {
        Account storage a = accounts[msg.sender];
        require(a.subscribed, "Subscription required");
        require(a.credits > MINIMUM_ACTION_CREDITS, "Top up required");
        unchecked { a.credits -= 1; }
        uint256 reward = rewardPerAction;
        if (reward > 0) a.pendingRewards += reward;
        emit ProtectedActionExecuted(msg.sender, a.credits, reward);
    }

    /// @notice Call only after the external $0.99 payment has been verified.
    function authorizeCreditTopUp(address account, uint256 creditsToAdd) external onlyOwner {
        require(account != address(0), "Invalid account");
        require(creditsToAdd > 0, "No credits");
        Account storage a = accounts[account];
        require(a.subscribed, "Not subscribed");
        require(a.credits <= MINIMUM_ACTION_CREDITS, "Top up not needed");
        a.credits += creditsToAdd;
        emit CreditsToppedUp(account, creditsToAdd, msg.sender);
    }

    function getPotRewards() external whenNotPaused {
        Account storage a = accounts[msg.sender];
        uint256 amount = a.pendingRewards;
        require(amount > 0, "No rewards");
        a.pendingRewards = 0;
        _safeTransfer(msg.sender, amount);
        emit RewardsClaimed(msg.sender, amount);
    }

    function accountStatus(address account) external view returns (bool subscribed, uint256 credits, uint256 pendingRewards, bool actionUnlocked) {
        Account storage a = accounts[account];
        return (a.subscribed, a.credits, a.pendingRewards, a.subscribed && a.credits > MINIMUM_ACTION_CREDITS && !paused);
    }

    function setSubscriptionPrice(uint256 newPrice) external onlyOwner {
        require(newPrice > 0, "Price is zero");
        emit SubscriptionPriceUpdated(subscriptionPrice, newPrice);
        subscriptionPrice = newPrice;
    }
    function setRewardPerAction(uint256 newAmount) external onlyOwner {
        emit RewardPerActionUpdated(rewardPerAction, newAmount);
        rewardPerAction = newAmount;
    }
    function pause() external onlyOwner { require(!paused, "Already paused"); paused = true; emit Paused(msg.sender); }
    function unpause() external onlyOwner { require(paused, "Not paused"); paused = false; emit Unpaused(msg.sender); }
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid owner");
        emit OwnershipTransferred(owner, newOwner); owner = newOwner;
    }
    function bridgeUrl() external pure returns (string memory) { return BRIDGE_URL; }

    function _safeTransfer(address to, uint256 amount) private {
        (bool ok, bytes memory data) = address(potToken).call(abi.encodeCall(IERC20Minimal.transfer, (to, amount)));
        require(ok && (data.length == 0 || abi.decode(data, (bool))), "POT transfer failed");
    }
    function _safeTransferFrom(address from, address to, uint256 amount) private {
        (bool ok, bytes memory data) = address(potToken).call(abi.encodeCall(IERC20Minimal.transferFrom, (from, to, amount)));
        require(ok && (data.length == 0 || abi.decode(data, (bool))), "POT transferFrom failed");
    }
}