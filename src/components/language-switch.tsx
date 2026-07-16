"use client";
import { Button } from "@heroui/react";
import { useEffect, useState } from "react";

const dictionary: Record<string, string> = {
    Servers: "服务器",
    "Dynamic Access Keys": "动态访问密钥",
    "Health Checks": "健康检查",
    Tags: "标签",
    Administrators: "管理员",
    Logout: "退出登录",
    Add: "添加",
    Save: "保存",
    Edit: "编辑",
    Delete: "删除",
    Remove: "移除",
    Settings: "设置",
    Metrics: "指标",
    "Access Keys": "访问密钥",
    Status: "状态",
    "Status:": "状态：",
    Available: "正常",
    "Not Available": "不可用",
    "Last check:": "最近检查：",
    "Interval:": "检查间隔：",
    "Not Checked Yet": "尚未检查",
    "Your Health Checks": "健康检查",
    "No health checks yet": "暂无健康检查",
    "Add an Outline server first. Its health check will appear after the background check runs.":
        "请先添加 Outline 服务器，后台检查运行后会显示在这里。",
    Tag: "标签",
    "All servers": "全部服务器",
    "Filter servers by tag": "按标签筛选服务器",
    "Filter health checks by tag": "按标签筛选健康检查",
    "No servers match the selected tag.": "没有符合所选标签的服务器。",
    ID: "编号",
    "Host/IP": "主机/IP",
    "Host/IP for new access keys": "新密钥主机/IP",
    "Port for new access keys": "新密钥端口",
    "Number of keys": "密钥数量",
    "Total data usage": "总流量",
    "Create administrator": "创建管理员",
    "Existing administrators": "已有管理员",
    "Create accounts and manage administrator access.": "创建账号并管理管理员权限。",
    Username: "用户名",
    "Initial password": "初始密码",
    Role: "角色",
    Actions: "操作",
    "Change password": "修改密码",
    "Assign servers": "分配服务器",
    Administrator: "管理员",
    "Super administrator": "超级管理员",
    Enabled: "已启用",
    You: "当前账号",
    "Server Settings": "服务器设置",
    "Editable Information": "可编辑信息",
    "Server name": "服务器名称",
    "Hostname or IP for new access keys": "新密钥使用的主机名或 IP",
    "Port for new access keys (Max: 65535)": "新密钥端口（最大 65535）",
    "Remove The Server": "移除服务器",
    "Health Check Details": "健康检查设置",
    "Health checks": "健康检查",
    Interval: "检查间隔",
    "Time (in minutes) between each server status check": "每次检查服务器状态的间隔时间（分钟）",
    Name: "名称",
    "New Tag": "新建标签",
    "Edit Tag": "编辑标签",
    NAME: "名称",
    ACTIONS: "操作",
    "Add Outline Server": "添加 Outline 服务器",
    "New Server": "新服务器",
    "Existing Server": "已有服务器",
    "Paste your installation output here": "在此粘贴安装输出",
    "Log into your VPN server and run this command": "登录 VPN 服务器并运行此命令",
    "Copy to clipboard": "复制",
    "Name or Hostname [+Enter]": "名称或主机名［回车搜索］",
    "Name [+Enter]": "名称［回车搜索］",
    "Create access key": "创建访问密钥",
    "Data limit": "流量限制",
    "Expiration date": "到期时间",
    Prefix: "前缀",
    Password: "密码",
    Cancel: "取消",
    Confirm: "确认",
    Close: "关闭",
    Search: "搜索",
    Back: "返回",
    "Confirm deletion": "确认删除",
    "Delete administrator": "删除管理员",
    "This action cannot be undone.": "此操作无法撤销。",
    "Change password for": "修改密码",
    "New password": "新密码",
    "Confirm new password": "确认新密码",
    "Confirm change": "确认修改",
    "Assign servers to": "分配服务器",
    "This administrator will only see and manage keys on selected servers.": "该管理员只能查看所选服务器并管理其密钥。",
    "Save access": "保存权限",
    "Set a new name for your server. Note that this will not be reflected on the devices of the users that you invited to connect to it":
        "设置新的服务器名称，此修改不会同步到已邀请用户的设备。",
    "This will not affect the existing access keys": "不会影响现有访问密钥",
    "This will not affect the existing access keys. Make sure the port is not in use by other programs":
        "不会影响现有访问密钥，请确保该端口未被其他程序占用。",
    "Please note that this action will only remove the server from the Outline Admin's database. The server itself will not be affected.":
        "此操作只会从 Outline Admin 数据库中移除服务器，不会影响服务器本身。",
    "Remove Server": "移除服务器",
    "Are you sure you want to remove this server?": "确定要移除此服务器吗？",
    "Server Error!": "服务器错误",
    "Could not update server. Something went wrong.": "无法更新服务器，请检查后重试。",
    "Access Key Details": "访问密钥详情",
    "Access Key Name": "密钥名称",
    "Create Access Key": "创建访问密钥",
    "Edit Access Key": "编辑访问密钥",
    "Data Usage": "已用流量",
    Expires: "到期时间",
    "No Result": "没有结果",
    "Data usage": "流量使用",
    Validity: "有效期",
    Share: "分享",
    None: "无",
    "Loading...": "加载中……",
    "No access keys yet.": "暂无访问密钥。",
    Create: "创建",
    "Learn more": "了解更多",
    "Failed to fetch server metrics.": "获取服务器指标失败。",
    "Total bandwidth usage (last 30 days)": "总带宽用量（最近 30 天）",
    "This shows the total amount of data transferred through the server over the past 30 days.":
        "这里显示最近 30 天通过该服务器传输的数据总量。",
    "Current bandwidth usage": "当前带宽用量",
    "ASes with most bandwidth usage (last 30 days)": "带宽用量最高的网络运营商（最近 30 天）",
    "Total Tunnel Time (last 30 days)": "隧道连接总时长（最近 30 天）",
    "ASes with highest Tunnel Time (last 30 days)": "隧道连接时长最高的网络运营商（最近 30 天）",
    "We are committed to protecting the privacy and security of our users. Each Outline server automatically collects aggregated and anonymized usage data. This data does not include information about the websites users visit or their communications. It is also not shared with the Outline team unless you, as the server administrator, explicitly opt in to sharing.":
        "我们致力于保护用户隐私和安全。每台 Outline 服务器只会收集汇总后的匿名使用数据，不包含用户访问的网站或通信内容；除非服务器管理员主动选择共享，否则这些数据不会发送给 Outline 团队。"
};

function translateNode(root: Node) {
    const apply = (node: Node) => {
        const raw = node.nodeValue;
        const value = raw?.trim();
        if (!raw || !value) return;
        let translated = dictionary[value];
        if (!translated) {
            const every = value.match(/^Every (\d+)m$/);
            const accounts = value.match(/^(\d+) administrator account\(s\)$/);
            const assign = value.match(/^Assign servers to (.+)$/);
            const password = value.match(/^Change password for (.+)$/);
            const metrics = value.match(/^(.+) \(.*\) Metrics$/);
            if (every) translated = `每 ${every[1]} 分钟`;
            else if (accounts) translated = `${accounts[1]} 个管理员账号`;
            else if (assign) translated = `为 ${assign[1]} 分配服务器`;
            else if (password) translated = `修改 ${password[1]} 的密码`;
            else if (metrics) translated = value.replace(/ Metrics$/, " 指标");
        }
        if (translated) node.nodeValue = raw.replace(value, translated);
    };
    if (root.nodeType === Node.TEXT_NODE) apply(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) apply(node);
    document.querySelectorAll("input[placeholder], textarea[placeholder], [aria-label], [title]").forEach((element) => {
        for (const attribute of ["placeholder", "aria-label", "title"]) {
            const value = element.getAttribute(attribute);
            if (value && dictionary[value]) element.setAttribute(attribute, dictionary[value]);
        }
    });
}

export function LanguageSwitch() {
    const [language, setLanguage] = useState("en");
    useEffect(() => {
        const saved = localStorage.getItem("oa-language") || "en";
        setLanguage(saved);
        document.documentElement.lang = saved === "zh" ? "zh-CN" : "en";
        if (saved !== "zh") return;
        translateNode(document.body);
        const observer = new MutationObserver((records) =>
            records.forEach((record) => {
                if (record.type === "characterData") translateNode(record.target);
                record.addedNodes.forEach(translateNode);
            })
        );
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        return () => observer.disconnect();
    }, []);
    const toggle = () => {
        const next = language === "zh" ? "en" : "zh";
        localStorage.setItem("oa-language", next);
        location.reload();
    };
    return (
        <Button size="sm" variant="flat" onPress={toggle}>
            {language === "zh" ? "English" : "中文"}
        </Button>
    );
}
