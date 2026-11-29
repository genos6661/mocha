<?php
require 'vendor/autoload.php';

$dispatcher = FastRoute\simpleDispatcher(function(FastRoute\RouteCollector $r) {
    $r->addRoute('GET', '/', 'pages/home.php');
    $r->addRoute('GET', '/home', 'pages/home.php');
    $r->addRoute('GET', '/forex', 'pages/forex.php');
    $r->addRoute('GET', '/forex-stock', 'pages/forex-stock.php');
    $r->addRoute('GET', '/forex-mutation', 'pages/forex-mutation.php');
    $r->addRoute('GET', '/order', 'pages/transaction/order.php');
    $r->addRoute('GET', '/order/edit', 'pages/transaction/order-edit.php');
    $r->addRoute('GET', '/branch', 'pages/branch.php');
    $r->addRoute('GET', '/contacts', 'pages/contacts.php');
    $r->addRoute('GET', '/account', 'pages/account.php');
    $r->addRoute('GET', '/fixed-asset', 'pages/coming-soon.php');
    $r->addRoute('GET', '/transaction', 'pages/transaction/transaction.php');
    $r->addRoute('GET', '/transaction/edit', 'pages/transaction/transaction-edit.php');
    $r->addRoute('GET', '/user-management', 'pages/setting/user-management.php');
    $r->addRoute('GET', '/settings', 'pages/setting/settings.php');
    $r->addRoute('GET', '/beginning-balance', 'pages/setting/beginning-balance.php');
    $r->addRoute('GET', '/profile', 'pages/setting/profile.php');
    $r->addRoute('GET', '/adjustment', 'pages/other-transaction/adjustment.php');
    $r->addRoute('GET', '/forex-transfer', 'pages/other-transaction/forex-transfer.php');
    $r->addRoute('GET', '/journal', 'pages/other-transaction/journal.php');
    $r->addRoute('GET', '/cash-transaction', 'pages/other-transaction/cash-transaction.php');
    $r->addRoute('GET', '/debt', 'pages/other-transaction/debt.php');

    // report
    $r->addRoute('GET', '/reports', 'pages/reports/reports.php');
    $r->addRoute('GET', '/bi-reports', 'pages/reports/bi-reports.php');
    $r->addRoute('GET', '/accounting-reports', 'pages/reports/accounting-reports.php');
    $r->addRoute('GET', '/other-reports', 'pages/reports/other-reports.php');
    $r->addRoute('GET', '/other-features', 'pages/reports/other-features.php');
    $r->addRoute('GET', '/guide-reports', 'pages/reports/guide-reports.php');
    $r->addRoute('GET', '/guide-report', 'pages/reports/guide-report.php');
    $r->addRoute('GET', '/summary-valas', 'pages/reports/bi-reports/summary-valas.php');
    $r->addRoute('GET', '/summary-valas-advance', 'pages/reports/bi-reports/summary-valas-advance.php');
    $r->addRoute('GET', '/lkub', 'pages/reports/bi-reports/lkub.php');
    $r->addRoute('GET', '/neraca', 'pages/reports/bi-reports/neraca.php');
    $r->addRoute('GET', '/laba-rugi', 'pages/reports/bi-reports/laba-rugi.php');
    $r->addRoute('GET', '/lkpe', 'pages/reports/bi-reports/lkpe.php');
    $r->addRoute('GET', '/ledger', 'pages/reports/accounting-reports/ledger.php');
    $r->addRoute('GET', '/debt-aging', 'pages/reports/accounting-reports/debt-aging.php');
    $r->addRoute('GET', '/cash-flow', 'pages/reports/accounting-reports/cash-flow.php');
    $r->addRoute('GET', '/logs-report', 'pages/reports/other-reports/logs-report.php');
    $r->addRoute('GET', '/transactions-summary', 'pages/reports/other-reports/transactions-summary.php');
    $r->addRoute('GET', '/transactions-detail', 'pages/reports/other-reports/transactions-detail.php');
    $r->addRoute('GET', '/customer-report', 'pages/reports/masda-reports/customer-report.php');
    $r->addRoute('GET', '/employee-report', 'pages/reports/masda-reports/employee-report.php');
    $r->addRoute('GET', '/partner-report', 'pages/reports/masda-reports/partner-report.php');
    $r->addRoute('GET', '/dttot-list', 'pages/reports/other-features/dttot-list.php');
    $r->addRoute('GET', '/threshold-report', 'pages/reports/other-features/threshold-report.php');

});

return $dispatcher;
?>
