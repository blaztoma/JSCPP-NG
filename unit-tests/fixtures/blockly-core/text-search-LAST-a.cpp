#include <iostream>
#include <string>

using namespace std;

int main() {
    auto rasta = string("labas").rfind("a");
    int pozicija = -1;
    if (rasta != string::npos) {
        pozicija = rasta;
    }
    cout << pozicija << "\n";
    return 0;
}
