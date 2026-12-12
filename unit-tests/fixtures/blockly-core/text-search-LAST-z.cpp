#include <iostream>
#include <string>

using namespace std;

int main() {
    auto rasta = string("labas").rfind("z");
    int pozicija = -1;
    if (rasta != string::npos) {
        pozicija = rasta;
    }
    cout << pozicija << "\n";
    return 0;
}
