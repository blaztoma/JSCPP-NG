#include <cctype>
#include <iostream>
#include <string>

using namespace std;

int main() {
    string tekstas = "laBAS";
    for (char& raide : tekstas) {
        raide = tolower((unsigned char) raide);
    }
    cout << tekstas << "\n";
    return 0;
}
