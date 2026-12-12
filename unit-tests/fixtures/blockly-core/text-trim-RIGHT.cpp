#include <iostream>
#include <string>

using namespace std;

int main() {
    string tekstas = "  labas  ";
    tekstas.erase(tekstas.find_last_not_of(' ') + 1);
    cout << tekstas << "\n";
    return 0;
}
